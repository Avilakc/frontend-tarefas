import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  keepPreviousData,
  useQuery,
  useMutation,
  useMutationState,
  useQueryClient,
} from "@tanstack/react-query";
import {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  type TaskInput,
  type TaskPage,
  type TaskStatus,
} from "../services/taskService";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../lib/errors";
import { MAX_TITLE_LENGTH, TaskItem } from "../components/TaskItem";

interface NewTaskForm {
  titulo: string;
}

interface UpdateVariables {
  id: number;
  data: Partial<TaskInput>;
}

const PAGE_SIZE = 10;
const TASKS_KEY = ["tasks"];

const FILTERS: { value: TaskStatus; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "pendentes", label: "Pendentes" },
  { value: "concluidas", label: "Concluídas" },
];

const EMPTY_MESSAGES: Record<TaskStatus, string> = {
  todas: "Nenhuma tarefa ainda. Adicione a primeira acima.",
  pendentes: "Nenhuma tarefa pendente.",
  concluidas: "Nenhuma tarefa concluída.",
};

export function Tasks() {
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<TaskStatus>("todas");
  const [pagina, setPagina] = useState(1);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewTaskForm>();

  const { data, isLoading, isError, isPlaceholderData } = useQuery({
    queryKey: [...TASKS_KEY, status, pagina],
    queryFn: () => listTasks({ status, pagina, limite: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
  const tasks = data?.tasks ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));

  const invalidateTasks = () =>
    queryClient.invalidateQueries({ queryKey: TASKS_KEY });

  const createMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      reset();
      return invalidateTasks();
    },
  });

  const updateMutation = useMutation({
    mutationKey: ["updateTask"],
    mutationFn: ({ id, data }: UpdateVariables) => updateTask(id, data),
    // Atualização otimista em todas as páginas/filtros em cache;
    // desfeita se a API falhar
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: TASKS_KEY });
      const previous = queryClient.getQueriesData<TaskPage>({
        queryKey: TASKS_KEY,
      });
      queryClient.setQueriesData<TaskPage>({ queryKey: TASKS_KEY }, (old) =>
        old && {
          ...old,
          tasks: old.tasks.map((t) => (t.id === id ? { ...t, ...data } : t)),
        },
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, value]) =>
        queryClient.setQueryData(key, value),
      );
    },
    onSettled: invalidateTasks,
  });

  const deleteMutation = useMutation({
    mutationKey: ["deleteTask"],
    mutationFn: deleteTask,
    onSuccess: () => {
      // Apagou o último item da página: volta uma página
      if (tasks.length === 1 && pagina > 1) setPagina((p) => p - 1);
      return invalidateTasks();
    },
  });

  // IDs com alguma ação em andamento, para desabilitar só as linhas afetadas
  const updatingIds = useMutationState({
    filters: { mutationKey: ["updateTask"], status: "pending" },
    select: (mutation) => (mutation.state.variables as UpdateVariables).id,
  });
  const deletingIds = useMutationState({
    filters: { mutationKey: ["deleteTask"], status: "pending" },
    select: (mutation) => mutation.state.variables as number,
  });

  const mutationError =
    createMutation.error ?? updateMutation.error ?? deleteMutation.error;

  function onCreate(form: NewTaskForm) {
    updateMutation.reset();
    deleteMutation.reset();
    createMutation.mutate({ titulo: form.titulo.trim() });
  }

  function changeFilter(next: TaskStatus) {
    setStatus(next);
    setPagina(1);
  }

  if (isLoading)
    return <p className="p-8 text-sm text-slate-500">Carregando...</p>;
  if (isError)
    return (
      <p className="p-8 text-sm text-red-600">Erro ao carregar tarefas.</p>
    );

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">
          Minhas tarefas
        </h1>
        {/* O ProtectedRoute redireciona para /login ao sair */}
        <button onClick={logout} className="text-sm text-slate-500 underline">
          Sair
        </button>
      </div>

      <form
        onSubmit={handleSubmit(onCreate)}
        noValidate
        className="mt-6 flex gap-2"
      >
        <label htmlFor="titulo" className="sr-only">
          Nova tarefa
        </label>
        <input
          id="titulo"
          {...register("titulo", {
            validate: (v) => v.trim().length > 0 || "Digite um título",
            maxLength: { value: MAX_TITLE_LENGTH, message: "Título muito longo" },
          })}
          placeholder="Nova tarefa"
          aria-invalid={Boolean(errors.titulo)}
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm aria-invalid:border-red-500"
        />
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {createMutation.isPending ? "Adicionando..." : "Adicionar"}
        </button>
      </form>

      {errors.titulo && (
        <p className="mt-1 text-xs text-red-600">{errors.titulo.message}</p>
      )}
      {mutationError && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {getErrorMessage(mutationError, "Não foi possível salvar a alteração.")}
        </p>
      )}

      <div role="group" aria-label="Filtrar tarefas" className="mt-6 flex gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            onClick={() => changeFilter(filter.value)}
            aria-pressed={status === filter.value}
            className="rounded-full border border-slate-300 px-3 py-1 text-sm text-slate-600 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
          >
            {filter.label}
          </button>
        ))}
      </div>

      {tasks.length === 0 ? (
        <p className="mt-10 text-center text-sm text-slate-500">
          {EMPTY_MESSAGES[status]}
        </p>
      ) : (
        <ul
          className={`mt-4 space-y-2 ${isPlaceholderData ? "opacity-60" : ""}`}
        >
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              isUpdating={updatingIds.includes(task.id)}
              isDeleting={deletingIds.includes(task.id)}
              onToggle={() =>
                updateMutation.mutate({
                  id: task.id,
                  data: { concluida: !task.concluida },
                })
              }
              onRename={(titulo) =>
                updateMutation.mutate({ id: task.id, data: { titulo } })
              }
              onDelete={() => deleteMutation.mutate(task.id)}
            />
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Paginação"
          className="mt-6 flex items-center justify-between text-sm text-slate-600"
        >
          <button
            onClick={() => setPagina((p) => p - 1)}
            disabled={pagina === 1}
            className="disabled:opacity-40"
          >
            ← Anterior
          </button>
          <span>
            Página {pagina} de {totalPages}
          </span>
          <button
            onClick={() => setPagina((p) => p + 1)}
            disabled={pagina >= totalPages || isPlaceholderData}
            className="disabled:opacity-40"
          >
            Próxima →
          </button>
        </nav>
      )}
    </div>
  );
}

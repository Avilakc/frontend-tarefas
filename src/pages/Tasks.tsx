import { useForm } from "react-hook-form";
import {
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
  type Task,
} from "../services/taskService";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../lib/errors";

interface NewTaskForm {
  titulo: string;
}

const TASKS_KEY = ["tasks"];

export function Tasks() {
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewTaskForm>();

  const {
    data: tasks,
    isLoading,
    isError,
  } = useQuery({
    queryKey: TASKS_KEY,
    queryFn: listTasks,
  });

  const invalidateTasks = () =>
    queryClient.invalidateQueries({ queryKey: TASKS_KEY });

  const createMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      reset();
      return invalidateTasks();
    },
  });

  const toggleMutation = useMutation({
    mutationKey: ["toggleTask"],
    mutationFn: (task: Task) =>
      updateTask(task.id, { concluida: !task.concluida }),
    // Atualização otimista: o checkbox muda na hora e volta se a API falhar
    onMutate: async (task) => {
      await queryClient.cancelQueries({ queryKey: TASKS_KEY });
      const previous = queryClient.getQueryData<Task[]>(TASKS_KEY);
      queryClient.setQueryData<Task[]>(TASKS_KEY, (old) =>
        old?.map((t) =>
          t.id === task.id ? { ...t, concluida: !task.concluida } : t,
        ),
      );
      return { previous };
    },
    onError: (_error, _task, context) => {
      queryClient.setQueryData(TASKS_KEY, context?.previous);
    },
    onSettled: invalidateTasks,
  });

  const deleteMutation = useMutation({
    mutationKey: ["deleteTask"],
    mutationFn: deleteTask,
    onSuccess: invalidateTasks,
  });

  // IDs com alguma ação em andamento, para desabilitar só as linhas afetadas
  const togglingIds = useMutationState({
    filters: { mutationKey: ["toggleTask"], status: "pending" },
    select: (mutation) => (mutation.state.variables as Task).id,
  });
  const deletingIds = useMutationState({
    filters: { mutationKey: ["deleteTask"], status: "pending" },
    select: (mutation) => mutation.state.variables as number,
  });

  const mutationError =
    createMutation.error ?? toggleMutation.error ?? deleteMutation.error;

  function onCreate(data: NewTaskForm) {
    toggleMutation.reset();
    deleteMutation.reset();
    createMutation.mutate({ titulo: data.titulo.trim() });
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
            maxLength: { value: 200, message: "Título muito longo" },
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

      {tasks?.length === 0 ? (
        <p className="mt-10 text-center text-sm text-slate-500">
          Nenhuma tarefa ainda. Adicione a primeira acima.
        </p>
      ) : (
        <ul className="mt-6 space-y-2">
          {tasks?.map((task) => {
            const isDeleting = deletingIds.includes(task.id);
            return (
              <li
                key={task.id}
                className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-3"
              >
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.concluida}
                    disabled={togglingIds.includes(task.id) || isDeleting}
                    onChange={() => toggleMutation.mutate(task)}
                  />
                  <span
                    className={
                      task.concluida
                        ? "text-slate-400 line-through"
                        : "text-slate-900"
                    }
                  >
                    {task.titulo}
                  </span>
                </label>
                <button
                  onClick={() => deleteMutation.mutate(task.id)}
                  disabled={isDeleting}
                  aria-label={`Excluir tarefa ${task.titulo}`}
                  className="text-sm text-red-500 disabled:opacity-50"
                >
                  {isDeleting ? "Excluindo..." : "Excluir"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

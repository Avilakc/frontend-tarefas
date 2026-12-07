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
  type FiltroResponsavel,
  type TaskInput,
  type TaskPage,
  type TaskStatus,
} from "../services/taskService";
import type { Membro, Projeto } from "../services/types";
import { getErrorMessage } from "../lib/errors";
import { podeEditarTarefas } from "../lib/permissoes";
import { MAX_TITLE_LENGTH, TaskItem } from "./TaskItem";
import { Pagination } from "./Pagination";
import { StatusFilter } from "./StatusFilter";

interface NewTaskForm {
  titulo: string;
  responsavelId: string;
}

interface UpdateVariables {
  id: number;
  data: Partial<TaskInput>;
}

export const PAGE_SIZE = 10;

const EMPTY_MESSAGES: Record<TaskStatus, string> = {
  todas: "Nenhuma tarefa ainda.",
  pendentes: "Nenhuma tarefa pendente.",
  concluidas: "Nenhuma tarefa concluída.",
};

interface ProjectTasksProps {
  projeto: Projeto;
  members: Membro[];
}

export function ProjectTasks({ projeto, members }: ProjectTasksProps) {
  const projetoId = projeto.id;
  const canEdit = podeEditarTarefas(projeto.meuPapel);
  const tasksKey = ["tarefas", projetoId];
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<TaskStatus>("todas");
  const [responsavel, setResponsavel] = useState<FiltroResponsavel | "">("");
  const [pagina, setPagina] = useState(1);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewTaskForm>({ defaultValues: { titulo: "", responsavelId: "" } });

  const { data, isLoading, isError, isPlaceholderData } = useQuery({
    queryKey: [...tasksKey, status, responsavel, pagina],
    queryFn: () =>
      listTasks(projetoId, {
        status,
        pagina,
        limite: PAGE_SIZE,
        ...(responsavel && { responsavel }),
      }),
    placeholderData: keepPreviousData,
  });
  const tasks = data?.tasks ?? [];

  // Contagens do projeto (cards e cabeçalho) também mudam
  const invalidateTasks = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: tasksKey }),
      queryClient.invalidateQueries({ queryKey: ["projetos"] }),
      queryClient.invalidateQueries({ queryKey: ["minhas-tarefas"] }),
    ]);

  const createMutation = useMutation({
    mutationFn: (data: TaskInput) => createTask(projetoId, data),
    onSuccess: () => {
      reset();
      return invalidateTasks();
    },
  });

  const updateMutation = useMutation({
    mutationKey: ["updateTask"],
    mutationFn: ({ id, data }: UpdateVariables) => updateTask(projetoId, id, data),
    // Atualização otimista em todas as páginas e filtros em cache;
    // desfeita se a API falhar
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: tasksKey });
      const previous = queryClient.getQueriesData<TaskPage>({ queryKey: tasksKey });
      const responsavelNovo =
        data.responsavelId === undefined
          ? undefined
          : (members.find((m) => m.usuarioId === data.responsavelId) ?? null);
      queryClient.setQueriesData<TaskPage>({ queryKey: tasksKey }, (old) =>
        old && {
          ...old,
          tasks: old.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  ...data,
                  ...(responsavelNovo !== undefined && {
                    responsavel: responsavelNovo && {
                      id: responsavelNovo.usuarioId,
                      nome: responsavelNovo.nome,
                    },
                  }),
                }
              : t,
          ),
        },
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, value]) => queryClient.setQueryData(key, value));
    },
    onSettled: invalidateTasks,
  });

  const deleteMutation = useMutation({
    mutationKey: ["deleteTask"],
    mutationFn: (id: number) => deleteTask(projetoId, id),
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
    createMutation.mutate({
      titulo: form.titulo.trim(),
      ...(form.responsavelId && { responsavelId: Number(form.responsavelId) }),
    });
  }

  function changeFilter(next: { status?: TaskStatus; responsavel?: FiltroResponsavel | "" }) {
    if (next.status !== undefined) setStatus(next.status);
    if (next.responsavel !== undefined) setResponsavel(next.responsavel);
    setPagina(1);
  }

  return (
    <section aria-labelledby="tarefas-titulo">
      <h2 id="tarefas-titulo" className="text-lg font-semibold text-slate-900">
        Tarefas
      </h2>

      {canEdit ? (
        <form onSubmit={handleSubmit(onCreate)} noValidate className="mt-4 flex flex-wrap gap-2">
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
            className="min-w-48 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm aria-invalid:border-red-500"
          />
          <label htmlFor="novo-responsavel" className="sr-only">
            Responsável
          </label>
          <select
            id="novo-responsavel"
            {...register("responsavelId")}
            className="rounded-md border border-slate-300 bg-white px-2 py-2 text-sm text-slate-700"
          >
            <option value="">Sem responsável</option>
            {members.map((m) => (
              <option key={m.usuarioId} value={m.usuarioId}>
                {m.nome}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {createMutation.isPending ? "Adicionando..." : "Adicionar"}
          </button>
        </form>
      ) : (
        <p className="mt-2 text-sm text-slate-500">
          Você é leitor neste projeto: pode ver as tarefas, mas não alterá-las.
        </p>
      )}

      {errors.titulo && (
        <p className="mt-1 text-xs text-red-600">{errors.titulo.message}</p>
      )}
      {mutationError && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {getErrorMessage(mutationError, "Não foi possível salvar a alteração.")}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <StatusFilter value={status} onChange={(s) => changeFilter({ status: s })} />
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Responsável
          <select
            value={responsavel}
            onChange={(e) =>
              changeFilter({ responsavel: e.target.value as FiltroResponsavel | "" })
            }
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm"
          >
            <option value="">Todos</option>
            <option value="eu">Eu</option>
            <option value="ninguem">Sem responsável</option>
            {members.map((m) => (
              <option key={m.usuarioId} value={m.usuarioId}>
                {m.nome}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading && <p className="mt-6 text-sm text-slate-500">Carregando...</p>}
      {isError && (
        <p className="mt-6 text-sm text-red-600">Erro ao carregar as tarefas.</p>
      )}

      {data && tasks.length === 0 && (
        <p className="mt-10 text-center text-sm text-slate-500">
          {responsavel ? "Nenhuma tarefa com esse filtro." : EMPTY_MESSAGES[status]}
        </p>
      )}

      {tasks.length > 0 && (
        <ul className={`mt-4 space-y-2 ${isPlaceholderData ? "opacity-60" : ""}`}>
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              canEdit={canEdit}
              members={members}
              isUpdating={updatingIds.includes(task.id)}
              isDeleting={deletingIds.includes(task.id)}
              onToggle={() =>
                updateMutation.mutate({ id: task.id, data: { concluida: !task.concluida } })
              }
              onRename={(titulo) => updateMutation.mutate({ id: task.id, data: { titulo } })}
              onAssign={(responsavelId) =>
                updateMutation.mutate({ id: task.id, data: { responsavelId } })
              }
              onDelete={() => deleteMutation.mutate(task.id)}
            />
          ))}
        </ul>
      )}

      <Pagination
        pagina={pagina}
        total={data?.total ?? 0}
        pageSize={PAGE_SIZE}
        isPlaceholderData={isPlaceholderData}
        onChange={setPagina}
      />
    </section>
  );
}

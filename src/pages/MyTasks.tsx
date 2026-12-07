import { useState } from "react";
import { Link } from "react-router-dom";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { listMyTasks, updateTask, type TaskStatus } from "../services/taskService";
import type { TaskComProjeto } from "../services/types";
import { getErrorMessage } from "../lib/errors";
import { TaskItem } from "../components/TaskItem";
import { StatusFilter } from "../components/StatusFilter";
import { Pagination } from "../components/Pagination";
import { PAGE_SIZE } from "../components/ProjectTasks";

export function MyTasks() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<TaskStatus>("pendentes");
  const [pagina, setPagina] = useState(1);

  const { data, isLoading, isError, isPlaceholderData } = useQuery({
    queryKey: ["minhas-tarefas", status, pagina],
    queryFn: () => listMyTasks({ status, pagina, limite: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  const updateMutation = useMutation({
    mutationFn: ({ task, data }: { task: TaskComProjeto; data: { concluida?: boolean; titulo?: string } }) =>
      updateTask(task.projetoId, task.id, data),
    onSettled: (_data, _error, { task }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["minhas-tarefas"] }),
        queryClient.invalidateQueries({ queryKey: ["tarefas", task.projetoId] }),
      ]),
  });

  const tasks = data?.tasks ?? [];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Minhas tarefas</h1>
      <p className="mt-1 text-sm text-slate-500">
        Tarefas atribuídas a você em todos os projetos.
      </p>

      <div className="mt-6">
        <StatusFilter
          value={status}
          onChange={(s) => {
            setStatus(s);
            setPagina(1);
          }}
        />
      </div>

      {updateMutation.error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {getErrorMessage(updateMutation.error, "Não foi possível salvar a alteração.")}
        </p>
      )}

      {isLoading && <p className="mt-6 text-sm text-slate-500">Carregando...</p>}
      {isError && (
        <p className="mt-6 text-sm text-red-600">Erro ao carregar as tarefas.</p>
      )}

      {data && tasks.length === 0 && (
        <p className="mt-10 text-center text-sm text-slate-500">
          Nenhuma tarefa atribuída a você
          {status === "pendentes" ? " pendente" : status === "concluidas" ? " concluída" : ""}.
        </p>
      )}

      {tasks.length > 0 && (
        <ul className={`mt-4 space-y-2 ${isPlaceholderData ? "opacity-60" : ""}`}>
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              // O papel em cada projeto não vem nesta lista: a API recusa (403)
              // se a pessoa for só leitora, e o erro aparece acima
              canEdit
              showAssignee={false}
              projectName={
                <Link to={`/projetos/${task.projeto.id}`} className="hover:underline">
                  {task.projeto.nome}
                </Link>
              }
              isUpdating={
                updateMutation.isPending && updateMutation.variables?.task.id === task.id
              }
              isDeleting={false}
              onToggle={() =>
                updateMutation.mutate({ task, data: { concluida: !task.concluida } })
              }
              onRename={(titulo) => updateMutation.mutate({ task, data: { titulo } })}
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
    </div>
  );
}

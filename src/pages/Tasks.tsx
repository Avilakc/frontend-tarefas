import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/taskService";
import { useAuth } from "../context/AuthContext";

interface NewTaskForm {
  titulo: string;
}

export function Tasks() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm<NewTaskForm>();

  const {
    data: tasks,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["tasks"],
    queryFn: listTasks,
  });

  const createMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      reset();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      titulo,
      concluida,
    }: {
      id: number;
      titulo: string;
      concluida: boolean;
    }) => updateTask(id, { titulo, concluida }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  function onCreate(data: NewTaskForm) {
    createMutation.mutate({ titulo: data.titulo });
  }

  function handleLogout() {
    logout();
    navigate("/login");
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
        <button
          onClick={handleLogout}
          className="text-sm text-slate-500 underline"
        >
          Sair
        </button>
      </div>

      <form onSubmit={handleSubmit(onCreate)} className="mt-6 flex gap-2">
        <input
          {...register("titulo")}
          placeholder="Nova tarefa"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {createMutation.isPending ? "Adicionando..." : "Adicionar"}
        </button>
      </form>

      <ul className="mt-6 space-y-2">
        {tasks?.map((task) => (
          <li
            key={task.id}
            className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-3"
          >
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={task.concluida}
                disabled={updateMutation.isPending}
                onChange={() =>
                  updateMutation.mutate({
                    id: task.id,
                    titulo: task.titulo,
                    concluida: !task.concluida,
                  })
                }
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
              disabled={deleteMutation.isPending}
              className="text-sm text-red-500 disabled:opacity-50"
            >
              {deleteMutation.isPending ? "Excluindo..." : "Excluir"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

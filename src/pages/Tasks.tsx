import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listar, criar, atualizar, deletar } from "../services/taskService";
import { useAuth } from "../context/AuthContext";

interface NovaTarefaForm {
  titulo: string;
}

export function Tasks() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm<NovaTarefaForm>();

  const {
    data: tarefas,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["tarefas"],
    queryFn: listar,
  });

  const criarMutation = useMutation({
    mutationFn: criar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarefas"] });
      reset();
    },
  });

  const atualizarMutation = useMutation({
    mutationFn: ({
      id,
      titulo,
      concluida,
    }: {
      id: number;
      titulo: string;
      concluida: boolean;
    }) => atualizar(id, { titulo, concluida }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarefas"] });
    },
  });

  const deletarMutation = useMutation({
    mutationFn: deletar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarefas"] });
    },
  });

  function onCriar(dados: NovaTarefaForm) {
    criarMutation.mutate({ titulo: dados.titulo });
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

      <form onSubmit={handleSubmit(onCriar)} className="mt-6 flex gap-2">
        <input
          {...register("titulo")}
          placeholder="Nova tarefa"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={criarMutation.isPending}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {criarMutation.isPending ? "Adicionando..." : "Adicionar"}
        </button>
      </form>

      <ul className="mt-6 space-y-2">
        {tarefas?.map((tarefa) => (
          <li
            key={tarefa.id}
            className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-3"
          >
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={tarefa.concluida}
                disabled={atualizarMutation.isPending}
                onChange={() =>
                  atualizarMutation.mutate({
                    id: tarefa.id,
                    titulo: tarefa.titulo,
                    concluida: !tarefa.concluida,
                  })
                }
              />
              <span
                className={
                  tarefa.concluida
                    ? "text-slate-400 line-through"
                    : "text-slate-900"
                }
              >
                {tarefa.titulo}
              </span>
            </label>
            <button
              onClick={() => deletarMutation.mutate(tarefa.id)}
              disabled={deletarMutation.isPending}
              className="text-sm text-red-500 disabled:opacity-50"
            >
              {deletarMutation.isPending ? "Excluindo..." : "Excluir"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

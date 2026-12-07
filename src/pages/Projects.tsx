import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createProject,
  listProjects,
  type ProjetoInput,
} from "../services/projectService";
import { getErrorMessage } from "../lib/errors";
import { PapelBadge } from "../components/PapelBadge";

interface NovoProjetoForm {
  nome: string;
  descricao: string;
}

export function Projects() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: projetos, isLoading, isError } = useQuery({
    queryKey: ["projetos"],
    queryFn: listProjects,
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NovoProjetoForm>();

  const createMutation = useMutation({
    mutationFn: (data: ProjetoInput) => createProject(data),
    onSuccess: (projeto) => {
      queryClient.invalidateQueries({ queryKey: ["projetos"] });
      navigate(`/projetos/${projeto.id}`);
    },
  });

  function onCreate(form: NovoProjetoForm) {
    const descricao = form.descricao.trim();
    createMutation.mutate({
      nome: form.nome.trim(),
      ...(descricao && { descricao }),
    });
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Projetos</h1>

      <form
        onSubmit={handleSubmit(onCreate)}
        noValidate
        className="mt-6 rounded-lg border border-slate-200 bg-white p-4"
      >
        <h2 className="text-sm font-medium text-slate-700">Novo projeto</h2>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="nome" className="sr-only">
            Nome do projeto
          </label>
          <input
            id="nome"
            placeholder="Nome do projeto"
            aria-invalid={Boolean(errors.nome)}
            {...register("nome", {
              validate: (v) => v.trim().length > 0 || "Digite um nome",
              maxLength: { value: 100, message: "Nome muito longo" },
            })}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm aria-invalid:border-red-500 sm:w-64"
          />
          <label htmlFor="descricao" className="sr-only">
            Descrição (opcional)
          </label>
          <input
            id="descricao"
            placeholder="Descrição (opcional)"
            {...register("descricao", {
              maxLength: { value: 500, message: "Descrição muito longa" },
            })}
            className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {createMutation.isPending ? "Criando..." : "Criar"}
          </button>
        </div>
        {(errors.nome || errors.descricao) && (
          <p className="mt-1 text-xs text-red-600">
            {errors.nome?.message ?? errors.descricao?.message}
          </p>
        )}
        {createMutation.error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {getErrorMessage(createMutation.error, "Não foi possível criar o projeto.")}
          </p>
        )}
      </form>

      {isLoading && <p className="mt-8 text-sm text-slate-500">Carregando...</p>}
      {isError && (
        <p className="mt-8 text-sm text-red-600">Erro ao carregar os projetos.</p>
      )}

      {projetos && projetos.length === 0 && (
        <p className="mt-10 text-center text-sm text-slate-500">
          Você ainda não participa de nenhum projeto. Crie o primeiro acima.
        </p>
      )}

      {projetos && projetos.length > 0 && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {projetos.map((projeto) => (
            <li key={projeto.id}>
              <Link
                to={`/projetos/${projeto.id}`}
                className="block h-full rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-400"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-medium break-words text-slate-900">
                    {projeto.nome}
                  </h2>
                  <PapelBadge papel={projeto.meuPapel} />
                </div>
                {projeto.descricao && (
                  <p className="mt-1 text-sm break-words text-slate-500">
                    {projeto.descricao}
                  </p>
                )}
                <p className="mt-3 text-xs text-slate-500">
                  {projeto.totalTarefas}{" "}
                  {projeto.totalTarefas === 1 ? "tarefa" : "tarefas"} ·{" "}
                  {projeto.totalMembros}{" "}
                  {projeto.totalMembros === 1 ? "membro" : "membros"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

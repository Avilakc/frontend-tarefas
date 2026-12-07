import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { deleteProject, getProject, updateProject } from "../services/projectService";
import { listMembers } from "../services/memberService";
import type { Projeto } from "../services/types";
import { getErrorMessage } from "../lib/errors";
import { ehDono } from "../lib/permissoes";
import { PapelBadge } from "../components/PapelBadge";
import { ProjectTasks } from "../components/ProjectTasks";
import { MembersPanel } from "../components/MembersPanel";
import { InvitesPanel } from "../components/InvitesPanel";

export function ProjectPage() {
  const projetoId = Number(useParams().projetoId);
  const {
    data: projeto,
    error,
    isLoading,
  } = useQuery({
    queryKey: ["projetos", projetoId],
    queryFn: () => getProject(projetoId),
    enabled: Number.isInteger(projetoId) && projetoId > 0,
  });
  const { data: members = [] } = useQuery({
    queryKey: ["membros", projetoId],
    queryFn: () => listMembers(projetoId),
    enabled: Boolean(projeto),
  });

  const naoEncontrado =
    !(projetoId > 0) ||
    (isAxiosError(error) && [400, 404].includes(error.response?.status ?? 0));

  if (naoEncontrado) {
    return (
      <div className="py-10 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Projeto não encontrado</h1>
        <p className="mt-2 text-sm text-slate-500">
          Ele não existe ou você não faz parte dele.
        </p>
        <Link to="/projetos" className="mt-4 inline-block text-sm underline">
          Voltar para os projetos
        </Link>
      </div>
    );
  }
  if (isLoading) return <p className="text-sm text-slate-500">Carregando...</p>;
  if (error || !projeto) {
    return <p className="text-sm text-red-600">Erro ao carregar o projeto.</p>;
  }

  return (
    <div>
      <Link to="/projetos" className="text-sm text-slate-500 hover:underline">
        ← Projetos
      </Link>
      <ProjectHeader projeto={projeto} />
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProjectTasks projeto={projeto} members={members} />
        </div>
        <aside className="space-y-8">
          <MembersPanel projeto={projeto} members={members} />
          {ehDono(projeto.meuPapel) && <InvitesPanel projetoId={projeto.id} />}
        </aside>
      </div>
    </div>
  );
}

function ProjectHeader({ projeto }: { projeto: Projeto }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editando, setEditando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [nome, setNome] = useState(projeto.nome);
  const [descricao, setDescricao] = useState(projeto.descricao ?? "");
  const dono = ehDono(projeto.meuPapel);

  const updateMutation = useMutation({
    mutationFn: () =>
      updateProject(projeto.id, {
        nome: nome.trim(),
        descricao: descricao.trim() || null,
      }),
    onSuccess: (atualizado) => {
      queryClient.setQueryData(["projetos", projeto.id], atualizado);
      queryClient.invalidateQueries({ queryKey: ["projetos"], exact: true });
      setEditando(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(projeto.id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["projetos", projeto.id] });
      queryClient.invalidateQueries({ queryKey: ["projetos"] });
      navigate("/projetos");
    },
  });

  const erro = updateMutation.error ?? deleteMutation.error;

  if (editando) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (nome.trim()) updateMutation.mutate();
        }}
        className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-white p-4"
      >
        <label className="block text-sm font-medium text-slate-700">
          Nome
          <input
            value={nome}
            maxLength={100}
            onChange={(e) => setNome(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Descrição
          <input
            value={descricao}
            maxLength={500}
            onChange={(e) => setDescricao(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal"
          />
        </label>
        {erro && (
          <p role="alert" className="text-sm text-red-600">
            {getErrorMessage(erro, "Não foi possível salvar.")}
          </p>
        )}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={updateMutation.isPending || !nome.trim()}
            className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
          >
            Salvar
          </button>
          <button
            type="button"
            onClick={() => setEditando(false)}
            className="rounded-md px-3 py-1.5 text-sm text-slate-600"
          >
            Cancelar
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold break-words text-slate-900">
            {projeto.nome}
          </h1>
          <PapelBadge papel={projeto.meuPapel} />
        </div>
        {projeto.descricao && (
          <p className="mt-1 text-sm break-words text-slate-500">{projeto.descricao}</p>
        )}
        {erro && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {getErrorMessage(erro, "Não foi possível concluir a ação.")}
          </p>
        )}
      </div>

      {dono && (
        <div className="flex items-center gap-3 text-sm">
          <button
            onClick={() => {
              setNome(projeto.nome);
              setDescricao(projeto.descricao ?? "");
              setEditando(true);
            }}
            className="text-slate-600 hover:underline"
          >
            Editar projeto
          </button>
          {confirmandoExclusao ? (
            <>
              <button
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="rounded-md bg-red-600 px-3 py-1.5 text-white disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Excluindo..." : "Confirmar exclusão"}
              </button>
              <button
                onClick={() => setConfirmandoExclusao(false)}
                className="text-slate-600"
              >
                Cancelar
              </button>
            </>
          ) : (
            <button
              onClick={() => setConfirmandoExclusao(true)}
              className="text-red-600 hover:underline"
            >
              Excluir projeto
            </button>
          )}
        </div>
      )}
    </div>
  );
}

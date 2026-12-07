import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  changeRole,
  removeMember,
  transferOwnership,
  type PapelAtribuivel,
} from "../services/memberService";
import type { Membro, Projeto } from "../services/types";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../lib/errors";
import { ehDono, NOME_PAPEL } from "../lib/permissoes";
import { PapelBadge } from "./PapelBadge";

interface Confirmacao {
  acao: "remover" | "transferir" | "sair";
  membro: Membro;
}

const PAPEIS_ATRIBUIVEIS: PapelAtribuivel[] = ["EDITOR", "LEITOR"];

const TEXTO_CONFIRMACAO: Record<Confirmacao["acao"], (nome: string) => string> =
  {
    remover: (nome) =>
      `Remover ${nome} do projeto? As tarefas atribuídas a essa pessoa ficam sem responsável.`,
    transferir: (nome) =>
      `Tornar ${nome} dono do projeto? Você passa a ser editor.`,
    sair: () =>
      "Sair do projeto? Para voltar, você vai precisar de um novo convite.",
  };

interface MembersPanelProps {
  projeto: Projeto;
  members: Membro[];
}

export function MembersPanel({ projeto, members }: MembersPanelProps) {
  const projetoId = projeto.id;
  const { userId } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);
  const dono = ehDono(projeto.meuPapel);

  // Mudanças de membros afetam papéis, contagens e responsáveis das tarefas
  const atualizar = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["membros", projetoId] }),
      queryClient.invalidateQueries({ queryKey: ["projetos"] }),
      queryClient.invalidateQueries({ queryKey: ["tarefas", projetoId] }),
    ]);

  const roleMutation = useMutation({
    mutationFn: ({
      usuarioId,
      papel,
    }: {
      usuarioId: number;
      papel: PapelAtribuivel;
    }) => changeRole(projetoId, usuarioId, papel),
    onSuccess: atualizar,
  });

  const confirmMutation = useMutation({
    mutationFn: ({ acao, membro }: Confirmacao) =>
      acao === "transferir"
        ? transferOwnership(projetoId, membro.usuarioId)
        : removeMember(projetoId, membro.usuarioId),
    onSuccess: async (_, { acao }) => {
      setConfirmacao(null);
      if (acao === "sair") {
        queryClient.removeQueries({ queryKey: ["projetos", projetoId] });
        queryClient.invalidateQueries({ queryKey: ["projetos"] });
        queryClient.invalidateQueries({ queryKey: ["minhas-tarefas"] });
        navigate("/projetos", { replace: true });
        return;
      }
      await atualizar();
    },
  });

  const erro = roleMutation.error ?? confirmMutation.error;

  return (
    <section aria-labelledby="membros-titulo">
      <h2 id="membros-titulo" className="text-lg font-semibold text-slate-900">
        Membros ({members.length})
      </h2>

      {erro && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {getErrorMessage(erro, "Não foi possível atualizar os membros.")}
        </p>
      )}

      <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
        {members.map((membro) => {
          const euMesmo = membro.usuarioId === userId;
          const gerenciavel = dono && !euMesmo;
          const podeSair = euMesmo && !dono;
          const confirmando =
            confirmacao?.membro.usuarioId === membro.usuarioId
              ? confirmacao
              : null;

          return (
            <li key={membro.usuarioId} className="px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {membro.nome}
                    {euMesmo && (
                      <span className="font-normal text-slate-500">
                        {" "}
                        (você)
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {membro.email}
                  </p>
                </div>

                {gerenciavel && membro.papel !== "DONO" ? (
                  <select
                    aria-label={`Papel de ${membro.nome}`}
                    value={membro.papel}
                    disabled={roleMutation.isPending}
                    onChange={(e) =>
                      roleMutation.mutate({
                        usuarioId: membro.usuarioId,
                        papel: e.target.value as PapelAtribuivel,
                      })
                    }
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                  >
                    {PAPEIS_ATRIBUIVEIS.map((papel) => (
                      <option key={papel} value={papel}>
                        {NOME_PAPEL[papel]}
                      </option>
                    ))}
                  </select>
                ) : (
                  <PapelBadge papel={membro.papel} />
                )}
              </div>

              {confirmando ? (
                <div className="mt-2 rounded-md bg-slate-50 p-2 text-xs">
                  <p className="text-slate-700">
                    {TEXTO_CONFIRMACAO[confirmando.acao](membro.nome)}
                  </p>
                  <div className="mt-2 flex gap-3">
                    <button
                      onClick={() => confirmMutation.mutate(confirmando)}
                      disabled={confirmMutation.isPending}
                      className="rounded-md bg-slate-900 px-2.5 py-1 text-white disabled:opacity-50"
                    >
                      Confirmar
                    </button>
                    <button
                      onClick={() => setConfirmacao(null)}
                      className="text-slate-600"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                (gerenciavel || podeSair) && (
                  <div className="mt-1 flex gap-3 text-xs">
                    {gerenciavel && (
                      <>
                        <button
                          onClick={() =>
                            setConfirmacao({ acao: "transferir", membro })
                          }
                          aria-label={`Tornar ${membro.nome} dono`}
                          className="text-slate-600 hover:underline"
                        >
                          Tornar dono
                        </button>
                        <button
                          onClick={() =>
                            setConfirmacao({ acao: "remover", membro })
                          }
                          aria-label={`Remover ${membro.nome}`}
                          className="text-red-600 hover:underline"
                        >
                          Remover
                        </button>
                      </>
                    )}
                    {podeSair && (
                      <button
                        onClick={() => setConfirmacao({ acao: "sair", membro })}
                        className="text-red-600 hover:underline"
                      >
                        Sair do projeto
                      </button>
                    )}
                  </div>
                )
              )}
            </li>
          );
        })}
      </ul>

      {dono && members.length > 1 && (
        <p className="mt-2 text-xs text-slate-500">
          Para sair do projeto, transfira a posse para outro membro antes.
        </p>
      )}
    </section>
  );
}

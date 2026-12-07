import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createInvite,
  listInvites,
  revokeInvite,
  type PapelAtribuivel,
} from "../services/memberService";
import { getErrorMessage } from "../lib/errors";
import { DESCRICAO_PAPEL, NOME_PAPEL } from "../lib/permissoes";
import { PapelBadge } from "./PapelBadge";

const formatarData = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });

/** O token vai no fragmento (#): o navegador não o envia ao servidor do frontend. */
const linkDoConvite = (token: string) =>
  `${window.location.origin}/convite#${token}`;

/** Gerar, listar e revogar convites. Só aparece para o dono. */
export function InvitesPanel({ projetoId }: { projetoId: number }) {
  const queryClient = useQueryClient();
  const convitesKey = ["convites", projetoId];
  const [papel, setPapel] = useState<PapelAtribuivel>("EDITOR");
  const [copiado, setCopiado] = useState(false);

  const { data: convites = [] } = useQuery({
    queryKey: convitesKey,
    queryFn: () => listInvites(projetoId),
  });

  const createMutation = useMutation({
    mutationFn: (p: PapelAtribuivel) => createInvite(projetoId, p),
    onSuccess: () => {
      setCopiado(false);
      queryClient.invalidateQueries({ queryKey: convitesKey });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (conviteId: number) => revokeInvite(projetoId, conviteId),
    onSuccess: (_, conviteId) => {
      // Revogar o convite recém-gerado também esconde o link dele
      if (createMutation.data?.id === conviteId) createMutation.reset();
      queryClient.invalidateQueries({ queryKey: convitesKey });
    },
  });

  const novo = createMutation.data;
  const link = novo ? linkDoConvite(novo.token) : "";
  const erro = createMutation.error ?? revokeMutation.error;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
    } catch {
      // Sem permissão de área de transferência: o campo continua selecionável
      setCopiado(false);
    }
  }

  return (
    <section aria-labelledby="convites-titulo">
      <h2 id="convites-titulo" className="text-lg font-semibold text-slate-900">
        Convidar
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Gere um link de uso único, válido por 7 dias, e envie para a pessoa.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          createMutation.mutate(papel);
        }}
        className="mt-3 flex gap-2"
      >
        <label htmlFor="papel-convite" className="sr-only">
          Papel de quem for convidado
        </label>
        <select
          id="papel-convite"
          value={papel}
          onChange={(e) => setPapel(e.target.value as PapelAtribuivel)}
          className="flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        >
          {(["EDITOR", "LEITOR"] as const).map((p) => (
            <option key={p} value={p}>
              {NOME_PAPEL[p]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="whitespace-nowrap rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {createMutation.isPending ? "Gerando..." : "Gerar link"}
        </button>
      </form>
      <p className="mt-1 text-xs text-slate-500">{DESCRICAO_PAPEL[papel]}.</p>

      {erro && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {getErrorMessage(erro, "Não foi possível atualizar os convites.")}
        </p>
      )}

      {novo && (
        <div className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 p-3">
          <label
            htmlFor="link-convite"
            className="text-xs font-medium text-emerald-900"
          >
            Link para {NOME_PAPEL[novo.papel].toLowerCase()}
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="link-convite"
              readOnly
              value={link}
              onFocus={(e) => e.target.select()}
              className="min-w-0 flex-1 rounded-md border border-emerald-200 bg-white px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={copiar}
              className="rounded-md border border-emerald-300 bg-white px-2.5 py-1 text-xs text-emerald-900"
            >
              {copiado ? "Copiado!" : "Copiar"}
            </button>
          </div>
          <p className="mt-1 text-xs text-emerald-800">
            O link só aparece agora: por segurança, o sistema guarda apenas uma
            versão irreversível dele.
          </p>
        </div>
      )}

      {convites.length > 0 && (
        <>
          <h3 className="mt-4 text-sm font-medium text-slate-700">
            Convites pendentes
          </h3>
          <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
            {convites.map((convite) => (
              <li
                key={convite.id}
                className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2">
                  <PapelBadge papel={convite.papel} />
                  <span className="text-slate-500">
                    expira em {formatarData(convite.expiraEm)}
                  </span>
                </span>
                <button
                  onClick={() => revokeMutation.mutate(convite.id)}
                  disabled={revokeMutation.isPending}
                  aria-label={`Revogar convite de ${NOME_PAPEL[convite.papel].toLowerCase()} que expira em ${formatarData(convite.expiraEm)}`}
                  className="text-red-600 hover:underline disabled:opacity-50"
                >
                  Revogar
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { acceptInvite, checkInvite } from "../services/memberService";
import { getErrorMessage } from "../lib/errors";
import { DESCRICAO_PAPEL, NOME_PAPEL } from "../lib/permissoes";

function Aviso({
  titulo,
  children,
}: {
  titulo: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <h1 className="text-xl font-semibold text-slate-900">{titulo}</h1>
      {children}
    </div>
  );
}

/**
 * Abre um link de convite (/convite#token). O token fica no fragmento da URL,
 * que o navegador nunca envia a servidor nenhum; daqui ele vai para a API no
 * corpo de um POST.
 */
export function InvitePage() {
  const token = useLocation().hash.slice(1);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: convite,
    error,
    isLoading,
  } = useQuery({
    queryKey: ["convite", token],
    queryFn: () => checkInvite(token),
    enabled: token.length > 0,
    retry: false,
  });

  const acceptMutation = useMutation({
    mutationFn: () => acceptInvite(token),
    onSuccess: ({ projetoId }) => {
      queryClient.removeQueries({ queryKey: ["convite"] });
      queryClient.invalidateQueries({ queryKey: ["projetos"] });
      // replace: tira o token do histórico do navegador
      navigate(`/projetos/${projetoId}`, { replace: true });
    },
  });

  const invalido =
    !token ||
    (isAxiosError(error) && [400, 404].includes(error.response?.status ?? 0));

  if (invalido) {
    return (
      <Aviso titulo="Convite inválido">
        <p className="mt-2 text-sm text-slate-500">
          Este link expirou, foi revogado ou já foi usado. Peça um novo ao dono
          do projeto.
        </p>
        <Link to="/projetos" className="mt-4 inline-block text-sm underline">
          Ir para os projetos
        </Link>
      </Aviso>
    );
  }
  if (isLoading)
    return <p className="text-sm text-slate-500">Carregando convite...</p>;
  if (error || !convite) {
    return (
      <Aviso titulo="Erro ao abrir o convite">
        <p role="alert" className="mt-2 text-sm text-red-600">
          {getErrorMessage(error, "Tente novamente em instantes.")}
        </p>
      </Aviso>
    );
  }

  const linkProjeto = `/projetos/${convite.projeto.id}`;

  if (convite.jaMembro) {
    return (
      <Aviso titulo={convite.projeto.nome}>
        <p className="mt-2 text-sm text-slate-500">
          Você já participa deste projeto.
        </p>
        <Link
          to={linkProjeto}
          replace
          className="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Abrir projeto
        </Link>
      </Aviso>
    );
  }

  return (
    <Aviso titulo={`Convite para ${convite.projeto.nome}`}>
      <p className="mt-2 text-sm text-slate-600">
        Você vai entrar como{" "}
        <strong>{NOME_PAPEL[convite.papel].toLowerCase()}</strong>:{" "}
        {DESCRICAO_PAPEL[convite.papel].toLowerCase()}.
      </p>
      {acceptMutation.error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {getErrorMessage(
            acceptMutation.error,
            "Não foi possível aceitar o convite.",
          )}
        </p>
      )}
      <div className="mt-5 flex justify-center gap-3">
        <button
          onClick={() => acceptMutation.mutate()}
          disabled={acceptMutation.isPending}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {acceptMutation.isPending ? "Entrando..." : "Aceitar convite"}
        </button>
        <Link
          to="/projetos"
          replace
          className="px-4 py-2 text-sm text-slate-600"
        >
          Agora não
        </Link>
      </div>
    </Aviso>
  );
}

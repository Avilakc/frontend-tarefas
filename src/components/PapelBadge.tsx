import type { Papel } from "../services/types";
import { DESCRICAO_PAPEL, NOME_PAPEL } from "../lib/permissoes";

const CORES: Record<Papel, string> = {
  DONO: "bg-amber-100 text-amber-800",
  EDITOR: "bg-sky-100 text-sky-800",
  LEITOR: "bg-slate-100 text-slate-700",
};

export function PapelBadge({ papel }: { papel: Papel }) {
  return (
    <span
      title={DESCRICAO_PAPEL[papel]}
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${CORES[papel]}`}
    >
      {NOME_PAPEL[papel]}
    </span>
  );
}

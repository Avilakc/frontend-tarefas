import type { Papel } from "../services/types";

// Espelha as regras da API. A interface só esconde o que daria 403:
// quem garante a permissão de verdade é sempre a API.
const NIVEL: Record<Papel, number> = { LEITOR: 1, EDITOR: 2, DONO: 3 };

export const podeEditarTarefas = (papel: Papel) => NIVEL[papel] >= NIVEL.EDITOR;
export const ehDono = (papel: Papel) => papel === "DONO";

export const NOME_PAPEL: Record<Papel, string> = {
  DONO: "Dono",
  EDITOR: "Editor",
  LEITOR: "Leitor",
};

export const DESCRICAO_PAPEL: Record<Papel, string> = {
  DONO: "Controle total do projeto",
  EDITOR: "Cria, edita e conclui tarefas",
  LEITOR: "Só visualiza",
};

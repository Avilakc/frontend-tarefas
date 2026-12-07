/** Tipos das respostas da API (veja /docs na api-tarefas) */

export type Papel = "DONO" | "EDITOR" | "LEITOR";

export interface Projeto {
  id: number;
  nome: string;
  descricao: string | null;
  criadoEm: string;
  atualizadoEm: string;
  meuPapel: Papel;
  totalTarefas: number;
  totalMembros: number;
}

export interface Responsavel {
  id: number;
  nome: string;
}

export interface Task {
  id: number;
  titulo: string;
  concluida: boolean;
  criadaEm: string;
  atualizadaEm: string;
  projetoId: number;
  criadorId: number | null;
  responsavelId: number | null;
  responsavel: Responsavel | null;
}

export interface TaskComProjeto extends Task {
  projeto: { id: number; nome: string };
}

export interface Membro {
  usuarioId: number;
  nome: string;
  email: string;
  papel: Papel;
  entrouEm: string;
}

export interface ConviteCriado {
  id: number;
  token: string;
  papel: Papel;
  expiraEm: string;
}

export interface ConvitePendente {
  id: number;
  papel: Papel;
  expiraEm: string;
  criadoEm: string;
}

export interface ConsultaConvite {
  projeto: { id: number; nome: string };
  papel: Papel;
  expiraEm: string;
  jaMembro: boolean;
}

import type { Membro, Projeto, Task } from "../services/types";

export const makeTask = (id: number, titulo: string, extra: Partial<Task> = {}): Task => ({
  id,
  titulo,
  concluida: false,
  criadaEm: "2026-01-01T00:00:00.000Z",
  atualizadaEm: "2026-01-01T00:00:00.000Z",
  projetoId: 1,
  criadorId: 1,
  responsavelId: null,
  responsavel: null,
  ...extra,
});

export const makeProjeto = (extra: Partial<Projeto> = {}): Projeto => ({
  id: 1,
  nome: "Projeto",
  descricao: null,
  criadoEm: "2026-01-01T00:00:00.000Z",
  atualizadoEm: "2026-01-01T00:00:00.000Z",
  meuPapel: "DONO",
  totalTarefas: 0,
  totalMembros: 2,
  ...extra,
});

export const membros: Membro[] = [
  { usuarioId: 1, nome: "Ana", email: "ana@x.com", papel: "DONO", entrouEm: "2026-01-01T00:00:00.000Z" },
  { usuarioId: 2, nome: "Bruno", email: "bruno@x.com", papel: "EDITOR", entrouEm: "2026-01-02T00:00:00.000Z" },
];

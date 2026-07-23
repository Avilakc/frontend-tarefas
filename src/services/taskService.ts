import { api } from "./api";

export interface Tarefa {
  id: number;
  titulo: string;
  concluida: boolean;
  criadaEm: string;
  usuarioId: number;
}

interface TarefaInput {
  titulo: string;
  concluida?: boolean;
}

export async function listar() {
  const response = await api.get<Tarefa[]>("/tarefas");
  return response.data;
}

export async function criar(dados: TarefaInput) {
  const response = await api.post<Tarefa>("/tarefas", dados);
  return response.data;
}

export async function atualizar(id: number, dados: TarefaInput) {
  const response = await api.put<Tarefa>(`/tarefas/${id}`, dados);
  return response.data;
}

export async function deletar(id: number) {
  await api.delete(`/tarefas/${id}`);
}

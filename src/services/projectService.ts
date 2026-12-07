import { api } from "./api";
import type { Projeto } from "./types";

export interface ProjetoInput {
  nome: string;
  descricao?: string | null;
}

export async function listProjects() {
  const response = await api.get<Projeto[]>("/projetos");
  return response.data;
}

export async function getProject(projetoId: number) {
  const response = await api.get<Projeto>(`/projetos/${projetoId}`);
  return response.data;
}

export async function createProject(data: ProjetoInput) {
  const response = await api.post<Projeto>("/projetos", data);
  return response.data;
}

export async function updateProject(projetoId: number, data: Partial<ProjetoInput>) {
  const response = await api.patch<Projeto>(`/projetos/${projetoId}`, data);
  return response.data;
}

export async function deleteProject(projetoId: number) {
  await api.delete(`/projetos/${projetoId}`);
}

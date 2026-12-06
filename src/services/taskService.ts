import { api } from "./api";

export interface Task {
  id: number;
  titulo: string;
  concluida: boolean;
  criadaEm: string;
  atualizadaEm?: string;
  usuarioId: number;
}

interface TaskInput {
  titulo: string;
  concluida?: boolean;
}

export async function listTasks() {
  const response = await api.get<Task[]>("/tarefas");
  return response.data;
}

export async function createTask(data: TaskInput) {
  const response = await api.post<Task>("/tarefas", data);
  return response.data;
}

export async function updateTask(id: number, data: Partial<TaskInput>) {
  const response = await api.put<Task>(`/tarefas/${id}`, data);
  return response.data;
}

export async function deleteTask(id: number) {
  await api.delete(`/tarefas/${id}`);
}

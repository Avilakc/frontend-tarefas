import { api } from "./api";

export interface Task {
  id: number;
  titulo: string;
  concluida: boolean;
  criadaEm: string;
  atualizadaEm?: string;
  usuarioId: number;
}

export interface TaskInput {
  titulo: string;
  concluida?: boolean;
}

export type TaskStatus = "todas" | "pendentes" | "concluidas";

export interface ListTasksParams {
  status: TaskStatus;
  pagina: number;
  limite: number;
}

export interface TaskPage {
  tasks: Task[];
  total: number;
}

export async function listTasks(params: ListTasksParams): Promise<TaskPage> {
  const response = await api.get<Task[]>("/tarefas", { params });
  const total = Number(response.headers["x-total-count"] ?? response.data.length);
  return { tasks: response.data, total };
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

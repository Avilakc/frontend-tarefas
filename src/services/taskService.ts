import { api } from "./api";
import type { Task, TaskComProjeto } from "./types";

export type { Task } from "./types";

export interface TaskInput {
  titulo: string;
  concluida?: boolean;
  /** null remove o responsável */
  responsavelId?: number | null;
}

export type TaskStatus = "todas" | "pendentes" | "concluidas";

/** "eu", "ninguem" ou o ID de um membro */
export type FiltroResponsavel = "eu" | "ninguem" | `${number}`;

export interface ListTasksParams {
  status: TaskStatus;
  pagina: number;
  limite: number;
  responsavel?: FiltroResponsavel;
}

export interface Page<T> {
  tasks: T[];
  total: number;
}

export type TaskPage = Page<Task>;

function toPage<T>(data: T[], headers: Record<string, unknown>): Page<T> {
  const total = Number(headers["x-total-count"] ?? data.length);
  return { tasks: data, total };
}

const base = (projetoId: number) => `/projetos/${projetoId}/tarefas`;

export async function listTasks(projetoId: number, params: ListTasksParams) {
  const response = await api.get<Task[]>(base(projetoId), { params });
  return toPage(response.data, response.headers);
}

export async function createTask(projetoId: number, data: TaskInput) {
  const response = await api.post<Task>(base(projetoId), data);
  return response.data;
}

export async function updateTask(
  projetoId: number,
  id: number,
  data: Partial<TaskInput>,
) {
  const response = await api.patch<Task>(`${base(projetoId)}/${id}`, data);
  return response.data;
}

export async function deleteTask(projetoId: number, id: number) {
  await api.delete(`${base(projetoId)}/${id}`);
}

/** Tarefas atribuídas a mim em todos os projetos */
export async function listMyTasks(params: Omit<ListTasksParams, "responsavel">) {
  const response = await api.get<TaskComProjeto[]>("/tarefas", { params });
  return toPage(response.data, response.headers);
}

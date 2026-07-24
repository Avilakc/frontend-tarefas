import { api } from "./api";

interface RegisterData {
  nome: string;
  email: string;
  senha: string;
}

interface LoginData {
  email: string;
  senha: string;
}

interface LoginResponse {
  token: string;
}

export async function registerUser(data: RegisterData) {
  const response = await api.post("/usuarios", data);
  return response.data;
}

export async function login(data: LoginData) {
  const response = await api.post<LoginResponse>("/login", data);
  return response.data;
}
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

export async function registrar(dados: RegisterData) {
  const response = await api.post("/usuarios", dados);
  return response.data;
}

export async function login(dados: LoginData) {
  const response = await api.post<LoginResponse>("/login", dados);
  return response.data;
}
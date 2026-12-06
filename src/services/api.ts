import axios from "axios";
import { getStoredToken } from "../lib/authStorage";

export const api = axios.create({
  // Em dev, "/api" passa pelo proxy do Vite (vite.config.ts)
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let onUnauthorized: (() => void) | null = null;

/** Registrado pelo AuthProvider para encerrar a sessão quando o token expira. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Um 401 no /login é só "senha errada": deixa a tela de login tratar.
    const isLoginRequest = error.config?.url === "/login";
    if (error.response?.status === 401 && !isLoginRequest) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

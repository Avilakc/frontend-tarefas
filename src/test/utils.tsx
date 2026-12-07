import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Routes } from "react-router-dom";
import { AxiosError, type AxiosResponse } from "axios";
import { AuthProvider } from "../context/AuthContext";
import { LocationDisplay } from "./LocationDisplay";

export function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

export function apiError(status: number, erro?: unknown) {
  return new AxiosError(
    "Request failed",
    "ERR_BAD_REQUEST",
    undefined,
    undefined,
    {
      status,
      data: { erro },
    } as AxiosResponse,
  );
}

/** Gera um JWT (não assinado) com o `exp` informado, em segundos. */
export function fakeJwt(exp: number, id = 1) {
  const encode = (obj: object) => btoa(JSON.stringify(obj));
  return `${encode({ alg: "HS256" })}.${encode({ id, exp })}.assinatura`;
}

/**
 * Renderiza rotas a partir de `path`, com todos os providers.
 * Com `userId`, já começa com a sessão desse usuário.
 */
export function renderRoutes(
  path: string,
  routes: React.ReactNode,
  { userId }: { userId?: number } = {},
) {
  if (userId !== undefined) {
    localStorage.setItem("token", fakeJwt(Date.now() / 1000 + 3600, userId));
  }
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>{routes}</Routes>
          <LocationDisplay />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
  return { queryClient };
}

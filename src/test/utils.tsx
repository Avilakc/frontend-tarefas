import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { AxiosError, type AxiosResponse } from "axios";
import { AuthProvider } from "../context/AuthContext";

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
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    data: { erro },
  } as AxiosResponse);
}

/** Gera um JWT (não assinado) com o `exp` informado, em segundos. */
export function fakeJwt(exp: number) {
  const encode = (obj: object) => btoa(JSON.stringify(obj));
  return `${encode({ alg: "HS256" })}.${encode({ id: 1, exp })}.assinatura`;
}

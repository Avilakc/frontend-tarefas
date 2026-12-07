import type { Location } from "react-router-dom";

export interface RedirectState {
  from?: Pick<Location, "pathname" | "search" | "hash">;
}

/** Para onde ir depois do login: a página que pediu login ou os projetos. */
export function destinoAposLogin(state: unknown) {
  const from = (state as RedirectState | null)?.from;
  // Só caminhos internos: o state vem do próprio ProtectedRoute
  if (!from?.pathname?.startsWith("/") || from.pathname.startsWith("//")) {
    return "/projetos";
  }
  return `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
}

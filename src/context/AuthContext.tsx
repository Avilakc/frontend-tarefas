import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setUnauthorizedHandler } from "../services/api";
import {
  clearStoredToken,
  getStoredToken,
  getUserId,
  storeToken,
} from "../lib/authStorage";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(getStoredToken);

  const login = useCallback((newToken: string) => {
    storeToken(newToken);
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    // Evita que o próximo usuário veja dados em cache do anterior
    queryClient.clear();
  }, [queryClient]);

  // Token expirado/inválido em qualquer requisição: encerra a sessão.
  // O ProtectedRoute redireciona para /login sem recarregar a página.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const value = useMemo(
    () => ({
      token,
      userId: getUserId(token),
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

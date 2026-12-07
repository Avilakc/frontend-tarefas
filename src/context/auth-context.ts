import { createContext } from "react";

export interface AuthContextType {
  token: string | null;
  /** ID do usuário logado (do token) */
  userId: number | null;
  isAuthenticated: boolean;
  login: (newToken: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

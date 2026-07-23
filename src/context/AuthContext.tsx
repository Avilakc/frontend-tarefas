import { createContext, useContext, useState } from "react";

interface AuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  login: (newToken: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  /// Login
  function login(newToken: string) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  ///Logout
  function logout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  const value = {
    token,
    isAuthenticated: Boolean(token),
    login,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth precisa ser usado dentro de um AuthProvider");
  }
  return context;
}

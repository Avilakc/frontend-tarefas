const TOKEN_KEY = "token";

export function getStoredToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && isTokenExpired(token)) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return token;
}

export function storeToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/** Lê o payload do JWT (sem validar a assinatura: isso é papel da API). */
function readPayload(token: string): { id?: unknown; exp?: unknown } | null {
  try {
    const payload = token.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function isTokenExpired(token: string) {
  const payload = readPayload(token);
  if (!payload) return true; // malformado
  return typeof payload.exp === "number" && payload.exp * 1000 <= Date.now();
}

/** ID do usuário dono do token */
export function getUserId(token: string | null): number | null {
  if (!token) return null;
  const id = readPayload(token)?.id;
  return typeof id === "number" ? id : null;
}

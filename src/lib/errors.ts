import { isAxiosError } from "axios";

/** Converte um erro da API em uma mensagem para mostrar ao usuário. */
export function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Não foi possível conectar ao servidor. Verifique sua conexão.";
    }
    const message = error.response.data?.erro;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
  }
  return fallback;
}

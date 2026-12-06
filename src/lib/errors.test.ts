import { describe, expect, it } from "vitest";
import { AxiosError } from "axios";
import { getErrorMessage } from "./errors";
import { apiError } from "../test/utils";

describe("getErrorMessage", () => {
  it("junta a lista de erros de validação da API", () => {
    expect(getErrorMessage(apiError(400, ["a", "b"]), "x")).toBe("a, b");
  });

  it("usa a mensagem da API quando é texto", () => {
    expect(getErrorMessage(apiError(404, "Não encontrada"), "x")).toBe(
      "Não encontrada",
    );
  });

  it("identifica falha de conexão", () => {
    expect(getErrorMessage(new AxiosError("Network Error"), "x")).toMatch(
      /conectar ao servidor/,
    );
  });

  it("usa o fallback para erros desconhecidos", () => {
    expect(getErrorMessage(new Error("boom"), "fallback")).toBe("fallback");
  });
});

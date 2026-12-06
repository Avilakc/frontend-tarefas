import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError } from "axios";
import { Login } from "./Login";
import { login } from "../services/authService";
import { apiError, renderWithProviders } from "../test/utils";

vi.mock("../services/authService");

async function submit(email: string, senha: string) {
  if (email) await userEvent.type(screen.getByLabelText("Email"), email);
  if (senha) await userEvent.type(screen.getByLabelText("Senha"), senha);
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("Login", () => {
  beforeEach(() => vi.resetAllMocks());

  it("valida campos obrigatórios sem chamar a API", async () => {
    renderWithProviders(<Login />);
    await submit("", "");
    expect(screen.getByText("Informe o email")).toBeInTheDocument();
    expect(screen.getByText("Informe a senha")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("mantém a mensagem na tela quando a senha está errada", async () => {
    vi.mocked(login).mockImplementation(async () => {
      throw apiError(401, "Email ou senha inválidos");
    });
    renderWithProviders(<Login />);
    await submit("a@b.com", "errada");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email ou senha inválidos",
    );
  });

  it("mostra erro de conexão quando a API está fora", async () => {
    vi.mocked(login).mockImplementation(async () => {
      throw new AxiosError("Network Error");
    });
    renderWithProviders(<Login />);
    await submit("a@b.com", "123456");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /conectar ao servidor/,
    );
  });

  it("guarda o token após login bem-sucedido", async () => {
    vi.mocked(login).mockResolvedValue({ token: "abc" });
    renderWithProviders(<Login />);
    await submit("a@b.com", "123456");
    await vi.waitFor(() => expect(localStorage.getItem("token")).toBe("abc"));
  });
});

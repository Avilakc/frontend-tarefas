import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import { login, registerUser } from "../services/authService";
import { fakeJwt, renderRoutes } from "../test/utils";
import { destinoAposLogin } from "../lib/redirect";

vi.mock("../services/authService");

const rotas = (
  <>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/convite" element={<p>Página do convite</p>} />
      <Route path="/projetos" element={<p>Projetos</p>} />
    </Route>
  </>
);

async function entrar() {
  await userEvent.type(screen.getByLabelText("Email"), "a@b.com");
  await userEvent.type(screen.getByLabelText("Senha"), "123456");
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("Voltar para a página pedida depois do login", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(login).mockResolvedValue({
      token: fakeJwt(Date.now() / 1000 + 3600),
    });
  });

  it("leva ao login e volta para o convite com o token", async () => {
    renderRoutes("/convite#tok123", rotas);
    expect(screen.getByTestId("location")).toHaveTextContent("/login");

    await entrar();
    expect(await screen.findByText("Página do convite")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/convite#tok123");
  });

  it("mantém o destino ao passar pelo cadastro", async () => {
    vi.mocked(registerUser).mockResolvedValue(undefined as never);
    renderRoutes("/convite#tok123", rotas);
    await userEvent.click(screen.getByRole("link", { name: "Criar conta" }));
    await userEvent.type(screen.getByLabelText("Nome"), "Carla");
    await userEvent.type(screen.getByLabelText("Email"), "c@x.com");
    await userEvent.type(screen.getByLabelText("Senha"), "123456");
    await userEvent.click(screen.getByRole("button", { name: "Criar conta" }));

    await screen.findByRole("heading", { name: "Entrar" });
    await entrar();
    expect(await screen.findByTestId("location")).toHaveTextContent(
      "/convite#tok123",
    );
  });

  it("sem destino guardado, vai para os projetos", async () => {
    renderRoutes("/login", rotas);
    await entrar();
    expect(await screen.findByText("Projetos")).toBeInTheDocument();
  });
});

describe("destinoAposLogin", () => {
  it.each([
    [null, "/projetos"],
    [
      { from: { pathname: "/projetos/3", search: "?x=1", hash: "" } },
      "/projetos/3?x=1",
    ],
    [{ from: { pathname: "//evil.com", search: "", hash: "" } }, "/projetos"],
    [
      { from: { pathname: "https://evil.com", search: "", hash: "" } },
      "/projetos",
    ],
  ])("%j → %s", (state, esperado) => {
    expect(destinoAposLogin(state)).toBe(esperado);
  });
});

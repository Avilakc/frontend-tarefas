import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Projects } from "./Projects";
import { createProject, listProjects } from "../services/projectService";
import { renderWithProviders } from "../test/utils";
import { makeProjeto } from "../test/fixtures";

vi.mock("../services/projectService");

describe("Projects", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listProjects).mockResolvedValue([
      makeProjeto({ id: 1, nome: "Pessoal", totalTarefas: 1, totalMembros: 1 }),
      makeProjeto({ id: 2, nome: "Equipe", meuPapel: "LEITOR", totalTarefas: 3 }),
    ]);
  });

  it("lista os projetos com o papel e as contagens", async () => {
    renderWithProviders(<Projects />);
    const equipe = await screen.findByRole("link", { name: /equipe/i });
    expect(equipe).toHaveAttribute("href", "/projetos/2");
    expect(equipe).toHaveTextContent("Leitor");
    expect(equipe).toHaveTextContent("3 tarefas · 2 membros");
    expect(screen.getByRole("link", { name: /pessoal/i })).toHaveTextContent(
      "1 tarefa · 1 membro",
    );
  });

  it("cria um projeto sem mandar descrição vazia", async () => {
    vi.mocked(createProject).mockResolvedValue(makeProjeto({ id: 9 }));
    renderWithProviders(<Projects />);
    await userEvent.type(screen.getByPlaceholderText("Nome do projeto"), "  Lançamento ");
    await userEvent.click(screen.getByRole("button", { name: "Criar" }));
    expect(createProject).toHaveBeenCalledWith({ nome: "Lançamento" });
  });

  it("não cria projeto sem nome", async () => {
    renderWithProviders(<Projects />);
    await userEvent.click(screen.getByRole("button", { name: "Criar" }));
    expect(await screen.findByText("Digite um nome")).toBeInTheDocument();
    expect(createProject).not.toHaveBeenCalled();
  });
});

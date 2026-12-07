import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "react-router-dom";
import { ProjectPage } from "./ProjectPage";
import { getProject } from "../services/projectService";
import { listInvites, listMembers } from "../services/memberService";
import { listTasks } from "../services/taskService";
import { apiError, renderRoutes } from "../test/utils";
import { makeProjeto, membros } from "../test/fixtures";

vi.mock("../services/projectService");
vi.mock("../services/memberService");
vi.mock("../services/taskService");

// Logado como Ana (id 1)
function renderAt(path: string) {
  renderRoutes(
    path,
    <Route path="/projetos/:projetoId" element={<ProjectPage />} />,
    {
      userId: 1,
    },
  );
}

describe("ProjectPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listMembers).mockResolvedValue(membros);
    vi.mocked(listTasks).mockResolvedValue({ tasks: [], total: 0 });
    vi.mocked(listInvites).mockResolvedValue([]);
  });

  it("mostra o projeto e as ações de dono", async () => {
    vi.mocked(getProject).mockResolvedValue(
      makeProjeto({ id: 5, nome: "Lançamento", descricao: "Site novo" }),
    );
    renderAt("/projetos/5");
    expect(
      await screen.findByRole("heading", { name: "Lançamento" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Site novo")).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Membros (2)" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Convidar" }),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Excluir projeto" }),
    );
    expect(
      screen.getByRole("button", { name: "Confirmar exclusão" }),
    ).toBeInTheDocument();
  });

  it("esconde as ações de dono para os outros papéis", async () => {
    vi.mocked(getProject).mockResolvedValue(
      makeProjeto({ meuPapel: "EDITOR" }),
    );
    renderAt("/projetos/1");
    await screen.findByRole("heading", { name: "Projeto" });
    expect(
      screen.queryByRole("button", { name: "Excluir projeto" }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Editar projeto" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Convidar" })).toBeNull();
    expect(listInvites).not.toHaveBeenCalled();
  });

  it("trata 404 (quem não é membro) como projeto não encontrado", async () => {
    vi.mocked(getProject).mockRejectedValue(
      apiError(404, "Projeto não encontrado"),
    );
    renderAt("/projetos/99");
    expect(
      await screen.findByText("Projeto não encontrado"),
    ).toBeInTheDocument();
  });

  it("ID inválido na URL também cai em não encontrado", async () => {
    renderAt("/projetos/abc");
    expect(
      await screen.findByText("Projeto não encontrado"),
    ).toBeInTheDocument();
    expect(getProject).not.toHaveBeenCalled();
  });
});

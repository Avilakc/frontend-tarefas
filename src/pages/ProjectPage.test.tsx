import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ProjectPage } from "./ProjectPage";
import { getProject } from "../services/projectService";
import { listMembers } from "../services/memberService";
import { listTasks } from "../services/taskService";
import { apiError } from "../test/utils";
import { makeProjeto, membros } from "../test/fixtures";

vi.mock("../services/projectService");
vi.mock("../services/memberService");
vi.mock("../services/taskService");

function renderAt(path: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/projetos/:projetoId" element={<ProjectPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("ProjectPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listMembers).mockResolvedValue(membros);
    vi.mocked(listTasks).mockResolvedValue({ tasks: [], total: 0 });
  });

  it("mostra o projeto e as ações de dono", async () => {
    vi.mocked(getProject).mockResolvedValue(
      makeProjeto({ id: 5, nome: "Lançamento", descricao: "Site novo" }),
    );
    renderAt("/projetos/5");
    expect(await screen.findByRole("heading", { name: "Lançamento" })).toBeInTheDocument();
    expect(screen.getByText("Site novo")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Excluir projeto" }));
    expect(screen.getByRole("button", { name: "Confirmar exclusão" })).toBeInTheDocument();
  });

  it("esconde as ações de dono para os outros papéis", async () => {
    vi.mocked(getProject).mockResolvedValue(makeProjeto({ meuPapel: "EDITOR" }));
    renderAt("/projetos/1");
    await screen.findByRole("heading", { name: "Projeto" });
    expect(screen.queryByRole("button", { name: "Excluir projeto" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Editar projeto" })).toBeNull();
  });

  it("trata 404 (quem não é membro) como projeto não encontrado", async () => {
    vi.mocked(getProject).mockRejectedValue(apiError(404, "Projeto não encontrado"));
    renderAt("/projetos/99");
    expect(await screen.findByText("Projeto não encontrado")).toBeInTheDocument();
  });

  it("ID inválido na URL também cai em não encontrado", async () => {
    renderAt("/projetos/abc");
    expect(await screen.findByText("Projeto não encontrado")).toBeInTheDocument();
    expect(getProject).not.toHaveBeenCalled();
  });
});

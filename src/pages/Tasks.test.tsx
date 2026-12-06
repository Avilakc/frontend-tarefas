import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tasks } from "./Tasks";
import { deleteTask, listTasks, updateTask } from "../services/taskService";
import { apiError, renderWithProviders } from "../test/utils";

vi.mock("../services/taskService");

const makeTask = (id: number, titulo: string, concluida = false) => ({
  id,
  titulo,
  concluida,
  criadaEm: "2026-01-01T00:00:00.000Z",
  usuarioId: 1,
});

describe("Tasks", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listTasks).mockResolvedValue({
      tasks: [makeTask(1, "Primeira"), makeTask(2, "Segunda")],
      total: 2,
    });
  });

  it("lista as tarefas", async () => {
    renderWithProviders(<Tasks />);
    expect(await screen.findByText("Primeira")).toBeInTheDocument();
    expect(screen.getByText("Segunda")).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: /paginação/i })).toBeNull();
  });

  it("filtra pelo status e volta para a página 1", async () => {
    renderWithProviders(<Tasks />);
    await screen.findByText("Primeira");
    await userEvent.click(screen.getByRole("button", { name: "Pendentes" }));
    expect(listTasks).toHaveBeenLastCalledWith({
      status: "pendentes",
      pagina: 1,
      limite: 10,
    });
  });

  it("mostra a paginação quando há mais de uma página", async () => {
    vi.mocked(listTasks).mockResolvedValue({
      tasks: [makeTask(1, "Primeira")],
      total: 25,
    });
    renderWithProviders(<Tasks />);
    expect(await screen.findByText("Página 1 de 3")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /próxima/i }));
    expect(listTasks).toHaveBeenLastCalledWith(
      expect.objectContaining({ pagina: 2 }),
    );
  });

  it("mostra estado vazio", async () => {
    vi.mocked(listTasks).mockResolvedValue({ tasks: [], total: 0 });
    renderWithProviders(<Tasks />);
    expect(await screen.findByText(/nenhuma tarefa ainda/i)).toBeInTheDocument();
  });

  it("desfaz a marcação e mostra o erro se a API falhar", async () => {
    vi.mocked(updateTask).mockImplementation(async () => {
      throw apiError(500, "Erro interno do servidor");
    });
    renderWithProviders(<Tasks />);
    const [checkbox] = await screen.findAllByRole("checkbox");
    await userEvent.click(checkbox);
    expect(await screen.findByRole("alert")).toHaveTextContent("Erro interno");
    expect(checkbox).not.toBeChecked();
  });

  it("desabilita só a tarefa que está sendo excluída", async () => {
    vi.mocked(deleteTask).mockReturnValue(new Promise(() => {}));
    renderWithProviders(<Tasks />);
    await screen.findByText("Primeira");
    await userEvent.click(screen.getByRole("button", { name: "Excluir tarefa Primeira" }));
    expect(screen.getByRole("button", { name: "Excluir tarefa Primeira" })).toHaveTextContent("Excluindo...");
    expect(screen.getByRole("button", { name: "Excluir tarefa Segunda" })).toBeEnabled();
  });
});

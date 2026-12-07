import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProjectTasks } from "./ProjectTasks";
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
} from "../services/taskService";
import { apiError, renderWithProviders } from "../test/utils";
import { makeProjeto, makeTask, membros } from "../test/fixtures";

vi.mock("../services/taskService");

const renderTasks = (meuPapel: "DONO" | "EDITOR" | "LEITOR" = "EDITOR") =>
  renderWithProviders(
    <ProjectTasks projeto={makeProjeto({ id: 7, meuPapel })} members={membros} />,
  );

describe("ProjectTasks", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listTasks).mockResolvedValue({
      tasks: [
        makeTask(1, "Primeira", { projetoId: 7 }),
        makeTask(2, "Segunda", {
          projetoId: 7,
          responsavelId: 2,
          responsavel: { id: 2, nome: "Bruno" },
        }),
      ],
      total: 2,
    });
  });

  it("lista as tarefas do projeto", async () => {
    renderTasks();
    expect(await screen.findByText("Primeira")).toBeInTheDocument();
    expect(listTasks).toHaveBeenCalledWith(7, { status: "todas", pagina: 1, limite: 10 });
    expect(screen.queryByRole("navigation", { name: /paginação/i })).toBeNull();
  });

  it("filtra por status e por responsável, voltando para a página 1", async () => {
    renderTasks();
    await screen.findByText("Primeira");
    await userEvent.click(screen.getByRole("button", { name: "Pendentes" }));
    await userEvent.selectOptions(screen.getByLabelText("Responsável", { selector: "select:not([id])" }), "Eu");
    expect(listTasks).toHaveBeenLastCalledWith(7, {
      status: "pendentes",
      pagina: 1,
      limite: 10,
      responsavel: "eu",
    });
  });

  it("cria uma tarefa já com responsável", async () => {
    vi.mocked(createTask).mockResolvedValue(makeTask(3, "Nova"));
    renderTasks();
    await screen.findByText("Primeira");
    await userEvent.type(screen.getByPlaceholderText("Nova tarefa"), "  Nova  ");
    await userEvent.selectOptions(screen.getByLabelText("Responsável", { selector: "#novo-responsavel" }), "Bruno");
    await userEvent.click(screen.getByRole("button", { name: "Adicionar" }));
    expect(createTask).toHaveBeenCalledWith(7, { titulo: "Nova", responsavelId: 2 });
  });

  it("leitor vê as tarefas, mas não as altera", async () => {
    renderTasks("LEITOR");
    expect(await screen.findByText("Primeira")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Nova tarefa")).toBeNull();
    expect(screen.getByText(/você é leitor/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /excluir tarefa/i })).toBeNull();
    screen.getAllByRole("checkbox").forEach((c) => expect(c).toBeDisabled());
    // Mostra o nome do responsável em vez do seletor
    const segunda = screen.getByText("Segunda").closest("li")!;
    expect(within(segunda).getByText("Bruno")).toBeInTheDocument();
  });

  it("mostra a paginação quando há mais de uma página", async () => {
    vi.mocked(listTasks).mockResolvedValue({ tasks: [makeTask(1, "Primeira")], total: 25 });
    renderTasks();
    expect(await screen.findByText("Página 1 de 3")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /próxima/i }));
    expect(listTasks).toHaveBeenLastCalledWith(7, expect.objectContaining({ pagina: 2 }));
  });

  it("mostra estado vazio", async () => {
    vi.mocked(listTasks).mockResolvedValue({ tasks: [], total: 0 });
    renderTasks();
    expect(await screen.findByText(/nenhuma tarefa ainda/i)).toBeInTheDocument();
  });

  it("desfaz a marcação e mostra o erro se a API falhar", async () => {
    vi.mocked(updateTask).mockImplementation(async () => {
      throw apiError(500, "Erro interno do servidor");
    });
    renderTasks();
    const [checkbox] = await screen.findAllByRole("checkbox");
    await userEvent.click(checkbox!);
    expect(await screen.findByRole("alert")).toHaveTextContent("Erro interno");
    expect(checkbox).not.toBeChecked();
  });

  it("desabilita só a tarefa que está sendo excluída", async () => {
    vi.mocked(deleteTask).mockReturnValue(new Promise(() => {}));
    renderTasks();
    await screen.findByText("Primeira");
    await userEvent.click(screen.getByRole("button", { name: "Excluir tarefa Primeira" }));
    expect(screen.getByRole("button", { name: "Excluir tarefa Primeira" })).toHaveTextContent(
      "Excluindo...",
    );
    expect(screen.getByRole("button", { name: "Excluir tarefa Segunda" })).toBeEnabled();
  });
});

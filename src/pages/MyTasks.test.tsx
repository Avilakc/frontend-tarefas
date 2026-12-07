import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MyTasks } from "./MyTasks";
import { listMyTasks, updateTask } from "../services/taskService";
import { renderWithProviders } from "../test/utils";
import { makeTask } from "../test/fixtures";

vi.mock("../services/taskService");

describe("MyTasks", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listMyTasks).mockResolvedValue({
      tasks: [
        { ...makeTask(4, "Revisar contrato", { projetoId: 3 }), projeto: { id: 3, nome: "Jurídico" } },
      ],
      total: 1,
    });
  });

  it("começa nas pendentes e mostra o projeto de cada tarefa", async () => {
    renderWithProviders(<MyTasks />);
    expect(await screen.findByText("Revisar contrato")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Jurídico" })).toHaveAttribute("href", "/projetos/3");
    expect(listMyTasks).toHaveBeenCalledWith({ status: "pendentes", pagina: 1, limite: 10 });
  });

  it("conclui a tarefa no projeto certo", async () => {
    vi.mocked(updateTask).mockResolvedValue(makeTask(4, "Revisar contrato"));
    renderWithProviders(<MyTasks />);
    await userEvent.click(await screen.findByRole("checkbox"));
    expect(updateTask).toHaveBeenCalledWith(3, 4, { concluida: true });
  });
});

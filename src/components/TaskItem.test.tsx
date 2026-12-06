import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskItem } from "./TaskItem";

const task = {
  id: 1,
  titulo: "Comprar pão",
  concluida: false,
  criadaEm: "2026-01-01T00:00:00.000Z",
  usuarioId: 1,
};

function setup() {
  const props = { onToggle: vi.fn(), onRename: vi.fn(), onDelete: vi.fn() };
  render(<TaskItem task={task} isUpdating={false} isDeleting={false} {...props} />);
  return props;
}

describe("TaskItem", () => {
  it("renomeia com Enter, removendo espaços", async () => {
    const { onRename } = setup();
    await userEvent.click(screen.getByRole("button", { name: /editar/i }));
    const input = screen.getByRole("textbox", { name: /editar título/i });
    await userEvent.clear(input);
    await userEvent.type(input, "  Comprar leite  {Enter}");
    expect(onRename).toHaveBeenCalledWith("Comprar leite");
  });

  it("cancela a edição com Escape", async () => {
    const { onRename } = setup();
    await userEvent.click(screen.getByRole("button", { name: /editar/i }));
    await userEvent.type(screen.getByRole("textbox"), " extra{Escape}");
    expect(onRename).not.toHaveBeenCalled();
    expect(screen.getByText("Comprar pão")).toBeInTheDocument();
  });

  it("não salva título vazio ou igual ao atual", async () => {
    const { onRename } = setup();
    await userEvent.click(screen.getByRole("button", { name: /editar/i }));
    await userEvent.type(screen.getByRole("textbox"), "{Enter}");
    await userEvent.click(screen.getByRole("button", { name: /editar/i }));
    await userEvent.clear(screen.getByRole("textbox"));
    await userEvent.type(screen.getByRole("textbox"), "   {Enter}");
    expect(onRename).not.toHaveBeenCalled();
  });

  it("marca como concluída e exclui", async () => {
    const { onToggle, onDelete } = setup();
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: /excluir/i }));
    expect(onToggle).toHaveBeenCalledOnce();
    expect(onDelete).toHaveBeenCalledOnce();
  });
});

import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskItem } from "./TaskItem";
import { makeTask, membros } from "../test/fixtures";

const task = makeTask(1, "Comprar pão");

function setup(canEdit = true) {
  const props = {
    onToggle: vi.fn(),
    onRename: vi.fn(),
    onDelete: vi.fn(),
    onAssign: vi.fn(),
  };
  render(
    <TaskItem
      task={task}
      canEdit={canEdit}
      members={membros}
      isUpdating={false}
      isDeleting={false}
      {...props}
    />,
  );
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

  it("atribui um responsável e remove com 'Sem responsável'", async () => {
    const { onAssign } = setup();
    const select = screen.getByRole("combobox", { name: /responsável/i });
    await userEvent.selectOptions(select, "Bruno");
    await userEvent.selectOptions(select, "Sem responsável");
    expect(onAssign).toHaveBeenNthCalledWith(1, 2);
    expect(onAssign).toHaveBeenNthCalledWith(2, null);
  });

  it("só leitura: sem edição, exclusão nem troca de responsável", () => {
    setup(false);
    expect(screen.getByRole("checkbox")).toBeDisabled();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });
});

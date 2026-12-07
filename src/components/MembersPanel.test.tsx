import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "react-router-dom";
import { MembersPanel } from "./MembersPanel";
import {
  changeRole,
  removeMember,
  transferOwnership,
} from "../services/memberService";
import type { Membro, Papel } from "../services/types";
import { apiError, renderRoutes } from "../test/utils";
import { makeProjeto, membros } from "../test/fixtures";

vi.mock("../services/memberService");

const equipe: Membro[] = [
  ...membros,
  {
    usuarioId: 3,
    nome: "Carla",
    email: "carla@x.com",
    papel: "LEITOR",
    entrouEm: "2026-01-03T00:00:00.000Z",
  },
];

function renderPanel(meuPapel: Papel, userId: number) {
  return renderRoutes(
    "/projetos/1",
    <>
      <Route
        path="/projetos/1"
        element={
          <MembersPanel projeto={makeProjeto({ meuPapel })} members={equipe} />
        }
      />
      <Route path="/projetos" element={<p>Lista de projetos</p>} />
    </>,
    { userId },
  );
}

const linha = (nome: string) => screen.getByText(nome).closest("li")!;

describe("MembersPanel", () => {
  beforeEach(() => vi.resetAllMocks());

  it("lista os membros e marca quem é você", () => {
    renderPanel("EDITOR", 2);
    expect(
      screen.getByRole("heading", { name: "Membros (3)" }),
    ).toBeInTheDocument();
    expect(within(linha("Bruno")).getByText("(você)")).toBeInTheDocument();
    expect(within(linha("Ana")).getByText("Dono")).toBeInTheDocument();
  });

  describe("como dono", () => {
    it("muda o papel de um membro", async () => {
      renderPanel("DONO", 1);
      await userEvent.selectOptions(
        screen.getByLabelText("Papel de Bruno"),
        "LEITOR",
      );
      expect(changeRole).toHaveBeenCalledWith(1, 2, "LEITOR");
    });

    it("não oferece ações sobre si mesmo", () => {
      renderPanel("DONO", 1);
      expect(screen.queryByLabelText("Papel de Ana")).toBeNull();
      expect(within(linha("Ana")).queryByRole("button")).toBeNull();
      expect(
        screen.queryByRole("button", { name: "Sair do projeto" }),
      ).toBeNull();
    });

    it("remove um membro só depois de confirmar", async () => {
      renderPanel("DONO", 1);
      await userEvent.click(
        screen.getByRole("button", { name: "Remover Carla" }),
      );
      expect(removeMember).not.toHaveBeenCalled();
      expect(
        within(linha("Carla")).getByText(/Remover Carla do projeto\?/),
      ).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
      expect(removeMember).toHaveBeenCalledWith(1, 3);
    });

    it("cancelar a confirmação não faz nada", async () => {
      renderPanel("DONO", 1);
      await userEvent.click(
        screen.getByRole("button", { name: "Remover Carla" }),
      );
      await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
      expect(screen.queryByRole("button", { name: "Confirmar" })).toBeNull();
      expect(removeMember).not.toHaveBeenCalled();
    });

    it("transfere a posse", async () => {
      renderPanel("DONO", 1);
      await userEvent.click(
        screen.getByRole("button", { name: "Tornar Bruno dono" }),
      );
      expect(screen.getByText(/Você passa a ser editor/)).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
      expect(transferOwnership).toHaveBeenCalledWith(1, 2);
    });

    it("mostra o erro da API", async () => {
      vi.mocked(removeMember).mockRejectedValue(
        apiError(404, "Membro não encontrado"),
      );
      renderPanel("DONO", 1);
      await userEvent.click(
        screen.getByRole("button", { name: "Remover Carla" }),
      );
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Membro não encontrado",
      );
    });
  });

  describe("como editor ou leitor", () => {
    it("não mostra controles de gestão", () => {
      renderPanel("EDITOR", 2);
      expect(screen.queryByRole("combobox")).toBeNull();
      expect(
        screen.queryByRole("button", { name: /Remover|Tornar/ }),
      ).toBeNull();
    });

    it("sai do projeto e volta para a lista", async () => {
      renderPanel("LEITOR", 3);
      await userEvent.click(
        screen.getByRole("button", { name: "Sair do projeto" }),
      );
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
      expect(removeMember).toHaveBeenCalledWith(1, 3);
      expect(await screen.findByText("Lista de projetos")).toBeInTheDocument();
    });
  });
});

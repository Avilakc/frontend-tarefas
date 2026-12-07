import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "react-router-dom";
import { InvitesPanel } from "./InvitesPanel";
import {
  createInvite,
  listInvites,
  revokeInvite,
} from "../services/memberService";
import { apiError, renderRoutes } from "../test/utils";

vi.mock("../services/memberService");

const pendente = {
  id: 7,
  papel: "LEITOR" as const,
  expiraEm: "2026-01-08T12:00:00.000Z",
  criadoEm: "2026-01-01T12:00:00.000Z",
};

function renderPanel() {
  renderRoutes(
    "/",
    <Route path="/" element={<InvitesPanel projetoId={1} />} />,
  );
}

describe("InvitesPanel", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listInvites).mockResolvedValue([]);
  });

  it("gera um link com o papel escolhido e o token no fragmento", async () => {
    vi.mocked(createInvite).mockResolvedValue({
      id: 9,
      token: "tok_secreto",
      papel: "LEITOR",
      expiraEm: "2026-01-08T12:00:00.000Z",
    });
    renderPanel();
    await userEvent.selectOptions(
      screen.getByLabelText("Papel de quem for convidado"),
      "LEITOR",
    );
    await userEvent.click(screen.getByRole("button", { name: "Gerar link" }));

    expect(createInvite).toHaveBeenCalledWith(1, "LEITOR");
    expect(await screen.findByLabelText("Link para leitor")).toHaveValue(
      `${window.location.origin}/convite#tok_secreto`,
    );
  });

  it("copia o link", async () => {
    const user = userEvent.setup();
    vi.mocked(createInvite).mockResolvedValue({
      id: 9,
      token: "abc",
      papel: "EDITOR",
      expiraEm: "2026-01-08T12:00:00.000Z",
    });
    renderPanel();
    await user.click(screen.getByRole("button", { name: "Gerar link" }));
    await user.click(await screen.findByRole("button", { name: "Copiar" }));

    expect(await navigator.clipboard.readText()).toBe(
      `${window.location.origin}/convite#abc`,
    );
    expect(
      screen.getByRole("button", { name: "Copiado!" }),
    ).toBeInTheDocument();
  });

  it("lista e revoga convites pendentes", async () => {
    vi.mocked(listInvites).mockResolvedValue([pendente]);
    renderPanel();
    await userEvent.click(
      await screen.findByRole("button", { name: /Revogar convite de leitor/ }),
    );
    expect(revokeInvite).toHaveBeenCalledWith(1, 7);
  });

  it("mostra o erro da API", async () => {
    vi.mocked(createInvite).mockRejectedValue(
      apiError(403, "Você não tem permissão"),
    );
    renderPanel();
    await userEvent.click(screen.getByRole("button", { name: "Gerar link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Você não tem permissão",
    );
  });
});

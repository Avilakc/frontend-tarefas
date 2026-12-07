import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "react-router-dom";
import { InvitePage } from "./InvitePage";
import { acceptInvite, checkInvite } from "../services/memberService";
import { apiError, renderRoutes } from "../test/utils";

vi.mock("../services/memberService");

const consulta = {
  projeto: { id: 4, nome: "Lançamento do site" },
  papel: "EDITOR" as const,
  expiraEm: "2026-01-08T12:00:00.000Z",
  jaMembro: false,
};

function renderAt(path: string) {
  renderRoutes(
    path,
    <>
      <Route path="/convite" element={<InvitePage />} />
      <Route path="/projetos/:id" element={<p>Página do projeto</p>} />
    </>,
    { userId: 3 },
  );
}

describe("InvitePage", () => {
  beforeEach(() => vi.resetAllMocks());

  it("mostra o projeto e o papel, e aceita o convite", async () => {
    vi.mocked(checkInvite).mockResolvedValue(consulta);
    vi.mocked(acceptInvite).mockResolvedValue({
      projetoId: 4,
      papel: "EDITOR",
    });
    renderAt("/convite#tok123");

    expect(
      await screen.findByRole("heading", {
        name: "Convite para Lançamento do site",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("editor")).toBeInTheDocument();
    expect(checkInvite).toHaveBeenCalledWith("tok123");

    await userEvent.click(
      screen.getByRole("button", { name: "Aceitar convite" }),
    );
    expect(acceptInvite).toHaveBeenCalledWith("tok123");
    expect(await screen.findByText("Página do projeto")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/projetos/4");
  });

  it("link sem token é inválido, sem chamar a API", () => {
    renderAt("/convite");
    expect(
      screen.getByRole("heading", { name: "Convite inválido" }),
    ).toBeInTheDocument();
    expect(checkInvite).not.toHaveBeenCalled();
  });

  it("convite expirado, usado ou revogado (404)", async () => {
    vi.mocked(checkInvite).mockRejectedValue(
      apiError(404, "Convite inválido ou expirado"),
    );
    renderAt("/convite#velho");
    expect(
      await screen.findByRole("heading", { name: "Convite inválido" }),
    ).toBeInTheDocument();
  });

  it("quem já é membro só abre o projeto", async () => {
    vi.mocked(checkInvite).mockResolvedValue({ ...consulta, jaMembro: true });
    renderAt("/convite#tok123");
    expect(
      await screen.findByText("Você já participa deste projeto."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Aceitar convite" }),
    ).toBeNull();
    expect(screen.getByRole("link", { name: "Abrir projeto" })).toHaveAttribute(
      "href",
      "/projetos/4",
    );
  });

  it("mostra o erro quando o aceite falha", async () => {
    vi.mocked(checkInvite).mockResolvedValue(consulta);
    vi.mocked(acceptInvite).mockRejectedValue(
      apiError(404, "Convite inválido ou expirado"),
    );
    renderAt("/convite#tok123");
    await userEvent.click(
      await screen.findByRole("button", { name: "Aceitar convite" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Convite inválido ou expirado",
    );
  });
});

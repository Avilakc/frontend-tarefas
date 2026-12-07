import { api } from "./api";
import type {
  ConsultaConvite,
  ConviteCriado,
  ConvitePendente,
  Membro,
  Papel,
} from "./types";

export type PapelAtribuivel = Exclude<Papel, "DONO">;

const base = (projetoId: number) => `/projetos/${projetoId}`;

export async function listMembers(projetoId: number) {
  const response = await api.get<Membro[]>(`${base(projetoId)}/membros`);
  return response.data;
}

export async function changeRole(
  projetoId: number,
  usuarioId: number,
  papel: PapelAtribuivel,
) {
  await api.patch(`${base(projetoId)}/membros/${usuarioId}`, { papel });
}

/** Remove um membro (dono) ou sai do projeto (quando é o próprio usuário) */
export async function removeMember(projetoId: number, usuarioId: number) {
  await api.delete(`${base(projetoId)}/membros/${usuarioId}`);
}

export async function transferOwnership(projetoId: number, usuarioId: number) {
  await api.post(`${base(projetoId)}/transferir`, { usuarioId });
}

export async function createInvite(projetoId: number, papel: PapelAtribuivel) {
  const response = await api.post<ConviteCriado>(`${base(projetoId)}/convites`, {
    papel,
  });
  return response.data;
}

export async function listInvites(projetoId: number) {
  const response = await api.get<ConvitePendente[]>(`${base(projetoId)}/convites`);
  return response.data;
}

export async function revokeInvite(projetoId: number, conviteId: number) {
  await api.delete(`${base(projetoId)}/convites/${conviteId}`);
}

// O token vai no corpo, não na URL, para não aparecer em logs
export async function checkInvite(token: string) {
  const response = await api.post<ConsultaConvite>("/convites/consultar", { token });
  return response.data;
}

export async function acceptInvite(token: string) {
  const response = await api.post<{ projetoId: number; papel: Papel }>(
    "/convites/aceitar",
    { token },
  );
  return response.data;
}

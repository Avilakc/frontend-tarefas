import { describe, expect, it } from "vitest";
import { getStoredToken, getUserId, storeToken } from "./authStorage";
import { fakeJwt } from "../test/utils";

const now = () => Math.floor(Date.now() / 1000);

describe("getStoredToken", () => {
  it("retorna o token ainda válido", () => {
    const token = fakeJwt(now() + 3600);
    storeToken(token);
    expect(getStoredToken()).toBe(token);
  });

  it("descarta token expirado", () => {
    storeToken(fakeJwt(now() - 10));
    expect(getStoredToken()).toBeNull();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("descarta token malformado", () => {
    storeToken("nao-e-um-jwt");
    expect(getStoredToken()).toBeNull();
  });
});

describe("getUserId", () => {
  it("lê o id do usuário do token", () => {
    expect(getUserId(fakeJwt(now() + 3600))).toBe(1);
  });

  it("retorna null sem token ou com token malformado", () => {
    expect(getUserId(null)).toBeNull();
    expect(getUserId("nao-e-um-jwt")).toBeNull();
  });
});

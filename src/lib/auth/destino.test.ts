import { NextResponse } from "next/server";
import { describe, expect, it } from "vitest";

import { safeNext } from "@/lib/tripulante";
import { comDestino } from "./destino";

const site = "https://exemplo.test";
const redirecionar = (para: string, pedido: string) =>
  comDestino(NextResponse.redirect(new URL(para, site)), new URL(pedido, site)).headers.get("location")!;
const next = (location: string) => new URL(location).searchParams.get("next");

describe("comDestino", () => {
  it("leva o link de convite pro login", () => {
    const location = redirecionar("/entrar", "/mesa/convite/abc123");
    expect(new URL(location).pathname).toBe("/entrar");
    expect(next(location)).toBe("/mesa/convite/abc123");
    expect(safeNext(next(location))).toBe("/mesa/convite/abc123");
  });

  it("mantém a query da página e descarta a interna do Next", () => {
    expect(next(redirecionar("/entrar", "/mesa/1?aba=mundo&_rsc=x1"))).toBe("/mesa/1?aba=mundo");
  });

  it("não deixa a query da página solta na tela de entrar", () => {
    const location = redirecionar("/entrar?aba=mundo", "/mesa/1?aba=mundo");
    expect([...new URL(location).searchParams.keys()]).toEqual(["next"]);
  });

  it("não mexe em redirecionamento que não é pro login", () => {
    expect(redirecionar("/mesa", "/mesa?neon_auth_session_verifier=v")).toBe(`${site}/mesa`);
  });

  it("não mexe em resposta que deixa passar", () => {
    expect(comDestino(NextResponse.next(), new URL("/mesa", site)).headers.get("location")).toBeNull();
  });
});

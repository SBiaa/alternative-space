import type { NextRequest } from "next/server";
import { comDestino } from "@/lib/auth/destino";
import { auth } from "@/lib/auth/server";

// Perfil, painel, Diário de Bordo, as fichas salvas (ficha, times, convites) e a Mesa do Mestre exigem login. Coleções, quizzes e o assistente
// de ficha (/fichas/shadowrun) ficam abertos e mostram mais pra quem entrou.
// O proxy só barra quem não entrou; quem é admin é conferido na página e em cada ação (src/lib/auth/admin.ts).
const exigirLogin = auth.middleware({ loginUrl: "/entrar" });

export default async function proxy(request: NextRequest) {
  return comDestino(await exigirLogin(request), request.nextUrl);
}

export const config = {
  matcher: ["/conta/:path*", "/admin/:path*", "/diario/:path*", "/fichas/times/:path*", "/fichas/convite/:path*", "/fichas/:id([0-9a-fA-F-]{36})", "/mesa", "/mesa/:path*"],
};

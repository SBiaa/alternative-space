// O middleware do Neon Auth manda pra /entrar sem dizer de onde a pessoa veio, e aí um link de convite
// se perde: depois do login ela cai na Base. Aqui o endereço pedido vai junto em ?next=, que a tela de
// entrar e a de cadastro já sabem usar.
export function comDestino<R extends Response>(resposta: R, pedido: URL): R {
  const location = resposta.headers.get("location");
  if (!location) return resposta;
  const alvo = new URL(location, pedido);
  if (alvo.pathname !== "/entrar") return resposta;

  const query = new URLSearchParams(pedido.search);
  query.delete("_rsc"); // parâmetro interno da navegação do Next
  const busca = query.toString();
  alvo.search = ""; // o middleware copia a query da página pra cá; ela já vai dentro do next
  alvo.searchParams.set("next", pedido.pathname + (busca ? `?${busca}` : ""));
  resposta.headers.set("location", alvo.toString());
  return resposta;
}

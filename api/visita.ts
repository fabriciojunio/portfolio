import { createHash, randomBytes } from "node:crypto";
import { aparelhoDe, ehRobo, lerVisita } from "../src/visitas/regras.js";

const LIMITE_POR_PESSOA = 150;
const LIMITE_POR_DIA = 20_000;
const PRAZO_DO_BANCO_MS = 4000;
const vazio = (status = 204) => new Response(null, { status, headers: { "cache-control": "no-store" } });

/** Uma consulta parametrizada pela interface HTTP do Neon. */
async function consultar(query: string, params: string[]): Promise<Record<string, string>[]> {
  const endereco = process.env.VISITAS_DATABASE_URL!;
  const servidor = new URL(endereco).host.replace(/^[^.]+\./, "api.");
  const resposta = await fetch(`https://${servidor}/sql`, {
    method: "POST",
    headers: { "Neon-Connection-String": endereco, "content-type": "application/json" },
    body: JSON.stringify({ query, params }),
    signal: AbortSignal.timeout(PRAZO_DO_BANCO_MS),
  });
  if (!resposta.ok) throw new Error(`banco respondeu ${resposta.status}`);
  return ((await resposta.json()) as { rows: Record<string, string>[] }).rows;
}

/** O sal nasce ao acaso, vale um dia e é apagado. Sem ele ninguém liga o código a um IP, nem eu. */
async function salDoDia(): Promise<string> {
  await consultar("DELETE FROM sal_do_dia WHERE dia < current_date", []);
  const [linha] = await consultar(
    `INSERT INTO sal_do_dia (dia, valor) VALUES (current_date, $1)
     ON CONFLICT (dia) DO UPDATE SET valor = sal_do_dia.valor RETURNING valor`,
    [randomBytes(32).toString("hex")],
  );
  return linha.valor;
}

export async function POST(pedido: Request): Promise<Response> {
  const cabecalho = (nome: string) => pedido.headers.get(nome) ?? "";
  if (cabecalho("sec-fetch-site") !== "same-origin") return vazio(403);
  const agente = cabecalho("user-agent");
  if (!process.env.VISITAS_DATABASE_URL || ehRobo(agente)) return vazio();
  const visita = lerVisita(await pedido.text());
  if (!visita) return vazio(400);

  const ip = cabecalho("x-real-ip") || cabecalho("x-forwarded-for").split(",")[0];
  const pais = /^[A-Z]{2}$/.test(cabecalho("x-vercel-ip-country")) ? cabecalho("x-vercel-ip-country") : "";
  try {
    const visitante = createHash("sha256").update(`${await salDoDia()}|${ip}|${agente}`).digest("hex").slice(0, 16);
    await consultar(
      `INSERT INTO visitas (dia, visitante, evento, alvo, pais, aparelho)
       SELECT current_date, $1, $2, $3, $4, $5
       WHERE (SELECT count(*) FROM visitas WHERE dia = current_date AND visitante = $1) < ${LIMITE_POR_PESSOA}
         AND (SELECT count(*) FROM visitas WHERE dia = current_date) < ${LIMITE_POR_DIA}
       ON CONFLICT (dia, visitante, evento, alvo) DO UPDATE SET vezes = least(visitas.vezes + 1, 1000)`,
      [visitante, visita.evento, visita.alvo, pais, aparelhoDe(agente)],
    );
  } catch (erro) {
    // O contador nunca atrapalha a página: registra a falha no log, sem dado de ninguém, e segue.
    console.error("visita não contada:", erro instanceof Error ? erro.message : "erro");
  }
  return vazio();
}

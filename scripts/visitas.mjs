// Mostra quem visitou o portfólio: node scripts/visitas.mjs [dias] (precisa de VISITAS_DATABASE_URL)
import { readFileSync } from "node:fs";

const endereco = process.env.VISITAS_DATABASE_URL;
if (!endereco) throw new Error("Falta VISITAS_DATABASE_URL. Use: npx vercel env run -e production -- node scripts/visitas.mjs");
const servidor = new URL(endereco).host.replace(/^[^.]+\./, "api.");
const consultar = async (query, params = []) => {
  const r = await fetch(`https://${servidor}/sql`, {
    method: "POST",
    headers: { "Neon-Connection-String": endereco },
    body: JSON.stringify({ query, params }),
  });
  if (!r.ok) throw new Error(`O banco respondeu ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).rows;
};

if (process.argv[2] === "criar") {
  for (const comando of readFileSync("db/visitas.sql", "utf-8").split(";").filter((c) => c.trim())) await consultar(comando);
  console.log("Tabelas prontas.");
} else {
  const dias = String(Number(process.argv[2]) || 7);
  const recorte = "FROM visitas WHERE dia > current_date - $1::int";
  const pessoas = "count(DISTINCT (dia, visitante))::int AS pessoas";
  const por = (campo, evento) => consultar(`SELECT ${campo}, ${pessoas} ${recorte} AND evento = '${evento}' GROUP BY 1 ORDER BY 2 DESC LIMIT 25`, [dias]);
  console.log(`Últimos ${dias} dias`);
  console.table(await por("dia", "entrou"));
  for (const [titulo, campo, evento] of [
    ["De onde vieram", "alvo", "entrou"], ["País", "pais", "entrou"], ["Aparelho", "aparelho", "entrou"],
    ["O que viram", "alvo", "viu"], ["Onde clicaram", "alvo", "clicou"], ["Jogaram", "alvo", "jogou"],
  ]) {
    console.log(titulo);
    console.table(await por(campo, evento));
  }
}

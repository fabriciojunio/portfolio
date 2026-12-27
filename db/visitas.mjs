// Contador de visitas do portfólio. Não guarda IP, cookie nem nome.
export const TABELAS = [
  `CREATE TABLE IF NOT EXISTS sal_do_dia (
    dia date PRIMARY KEY,
    valor text NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS visitas (
    dia date NOT NULL,
    visitante text NOT NULL,
    evento text NOT NULL,
    alvo text NOT NULL,
    pais text NOT NULL DEFAULT '',
    aparelho text NOT NULL DEFAULT '',
    vezes integer NOT NULL DEFAULT 1,
    primeira timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (dia, visitante, evento, alvo)
  )`,
];

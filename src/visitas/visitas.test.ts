// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../../api/visita";
import { aparelhoDe, ehRobo, lerVisita, origemDe } from "./regras";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36";
const pedir = (corpo: string, extras: Record<string, string> = {}) =>
  POST(new Request("https://site.test/api/visita", {
    method: "POST",
    body: corpo,
    headers: { "sec-fetch-site": "same-origin", "user-agent": CHROME, "x-real-ip": "203.0.113.7", "x-vercel-ip-country": "BR", ...extras },
  }));
const clique = JSON.stringify({ evento: "clicou", alvo: "brecha: Código" });

describe("regras do contador", () => {
  it("só aceita evento conhecido e alvo curto, sem marcação", () => {
    expect(lerVisita(clique)).toEqual({ evento: "clicou", alvo: "brecha: Código" });
    for (const ruim of ["", "{", "null", '{"evento":"x","alvo":"a"}', '{"evento":"viu","alvo":"<script>"}', '{"evento":"viu","alvo":1}',
      JSON.stringify({ evento: "viu", alvo: "a'); DROP TABLE visitas" }), JSON.stringify({ evento: "viu", alvo: "a".repeat(400) })]) {
      expect(lerVisita(ruim), ruim).toBeNull();
    }
  });

  it("guarda só o site de origem, ou a marca do link que eu divulguei", () => {
    expect(origemDe("https://www.linkedin.com/feed/?segredo=1", "", "site.test")).toBe("linkedin.com");
    expect(origemDe("https://site.test/en", "", "site.test")).toBe("direto");
    expect(origemDe("", "?de=curriculo", "site.test")).toBe("curriculo");
    expect(origemDe("", "?de=<b>", "site.test")).toBe("direto");
  });

  it("separa robô, celular e computador", () => {
    expect(ehRobo("LinkedInBot/1.0")).toBe(true);
    expect(ehRobo("")).toBe(true);
    expect(ehRobo(CHROME)).toBe(false);
    expect(aparelhoDe("Mozilla/5.0 (iPhone; CPU iPhone OS 19)")).toBe("celular");
  });
});

describe("rota /api/visita", () => {
  const banco = vi.fn(async (_url: string, opcoes: RequestInit) => {
    const { query } = JSON.parse(opcoes.body as string);
    return Response.json({ rows: query.includes("RETURNING valor") ? [{ valor: "sal" }] : [] });
  });
  beforeEach(() => {
    vi.stubEnv("VISITAS_DATABASE_URL", "postgres://u:s@ep-teste.sa-east-1.aws.neon.tech/db");
    vi.stubGlobal("fetch", banco);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    banco.mockClear();
  });

  it("conta o clique sem mandar o IP para o banco", async () => {
    expect((await pedir(clique)).status).toBe(204);
    const enviados = banco.mock.calls.map(([, o]) => o.body as string);
    expect(enviados.at(-1)).toContain("brecha: Código");
    expect(enviados.join()).not.toContain("203.0.113.7");
    const { params } = JSON.parse(enviados.at(-1)!);
    expect(params[0]).toMatch(/^[0-9a-f]{16}$/);
    expect(params.slice(3)).toEqual(["BR", "computador"]);
  });

  it("recusa outro site e corpo inválido sem tocar no banco, e ignora robô", async () => {
    expect((await pedir(clique, { "sec-fetch-site": "cross-site" })).status).toBe(403);
    expect((await pedir("lixo")).status).toBe(400);
    expect((await pedir(clique, { "user-agent": "Googlebot/2.1" })).status).toBe(204);
    expect(banco).not.toHaveBeenCalled();
  });

  it("se o banco cair, a página nem percebe", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    banco.mockRejectedValueOnce(new Error("fora"));
    expect((await pedir(clique)).status).toBe(204);
    expect(log).toHaveBeenCalledOnce();
  });
});

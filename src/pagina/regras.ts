import type { Frases } from "./frases";

export interface Prioridade { nivel: 1 | 2 | 3 | 4; dias: number; motivo: string }

const PRAZO_EM_DIAS = { 1: 7, 2: 30, 3: 90, 4: 180 } as const;
const EPSS_PROVAVEL = 50;
const EPSS_ACIMA_DA_MEDIA = 10;

/** Mesma ordem de decisão de internal/priority/priority.go, do crivo. Severidade: 0 baixa a 3 crítica. */
export function priorizar(severidade: number, epss: number, explorada: boolean, f: Frases["motivos"]): Prioridade {
  const resultado = (nivel: Prioridade["nivel"], motivo: string): Prioridade => ({ nivel, dias: PRAZO_EM_DIAS[nivel], motivo });
  if (explorada) return resultado(1, f.kev);
  if (severidade === 3) return resultado(1, f.critica);
  if (epss >= EPSS_PROVAVEL) return resultado(1, f.provavel(epss));
  if (severidade === 2) return resultado(2, f.alta);
  if (epss >= EPSS_ACIMA_DA_MEDIA) return resultado(2, f.acima(epss));
  if (severidade === 1) return resultado(3, f.media);
  return resultado(4, f.baixa);
}

const VISITAS_NA_TELA = 24;

/** Fila do app de campo: só sai do aparelho quando há rede, e na ordem em que entrou. */
export class FilaDeVisitas {
  aparelho = [1, 2, 3];
  servidor: number[] = [];
  rede = false;
  private ultima = 3;

  registrar(): void {
    if (this.ultima >= VISITAS_NA_TELA) {
      this.ultima = 0;
      this.aparelho = [];
      this.servidor = [];
    }
    this.aparelho.push(++this.ultima);
  }

  /** Envia uma visita. Devolve false quando não havia o que enviar ou como enviar. */
  enviar(): boolean {
    if (!this.rede || this.aparelho.length === 0) return false;
    this.servidor.push(this.aparelho.shift()!);
    return true;
  }
}

const LUZ_MINIMA = 40;

/** A luz controla quanto do pulso sobra em relação ao ruído. Abaixo do limite, sem número. */
export function lerPulso(luz: number): { confiavel: boolean; pulso: number; ruido: number } {
  const l = luz / 100;
  return { confiavel: luz >= LUZ_MINIMA, pulso: 0.15 + 0.85 * l, ruido: 0.05 + 0.75 * (1 - l) ** 2 };
}

/** Dez faixas de risco do teste do Anteparo, da mais segura à mais arriscada: clientes e quantos não pagaram. */
const FAIXAS_DE_RISCO: readonly (readonly [number, number])[] = [
  [682, 40], [721, 52], [819, 65], [757, 89], [730, 102], [783, 124], [749, 144], [748, 191], [743, 312], [760, 539],
];

/** O que acontece quando as faixas mais arriscadas são recusadas. Devolve frações de 0 a 1. */
export function recusar(faixas: number): { recusados: number; calotesEvitados: number; bonsRecusados: number; caloteQueSobra: number } {
  const somar = (lista: typeof FAIXAS_DE_RISCO) => lista.reduce(([c, n], [clientes, calotes]) => [c + clientes, n + calotes], [0, 0]);
  const [clientes, calotes] = somar(FAIXAS_DE_RISCO);
  const [fora, calotesFora] = somar(FAIXAS_DE_RISCO.slice(FAIXAS_DE_RISCO.length - faixas));
  return {
    recusados: fora / clientes,
    calotesEvitados: calotesFora / calotes,
    bonsRecusados: (fora - calotesFora) / (clientes - calotes),
    caloteQueSobra: (calotes - calotesFora) / (clientes - fora),
  };
}

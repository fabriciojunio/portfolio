import type { Evento } from "./kaida/mundo";

/** Textos que só aparecem quando alguém mexe na página. O resto já vem escrito no HTML. */
export interface Frases {
  decimal: "," | ".";
  bancoVazou: [string, string];
  bancoSegurou: [string, string];
  sessao: string;
  comSinal: string;
  semSinal: string;
  saga: { criado: string; reserva: string; aprova: string; baixa: string; confirmado: string; recusa: string; devolve: string; cancelado: string };
  prazo: (dias: number, motivo: string) => string;
  motivos: { kev: string; critica: string; provavel: (epss: number) => string; alta: string; acima: (epss: number) => string; media: string; baixa: string };
  modelos: [string, string, string, string, string];
  efeitoDoCorte: [string, string, string];
  pulsoFirme: string;
  pulsoFraco: string;
  copiado: string;
  copieAcima: string;
  jogoCarregando: string;
  jogarDeNovo: string;
  jogoVida: string;
  jogoMoedas: string;
  jogo: Partial<Record<Evento, string>>;
}

const pt: Frases = {
  decimal: ",",
  bancoVazou: ["Vazou.", "A v1 confere se a Ana entrou, mas não confere se a conta é dela. Agora peça na v2."],
  bancoSegurou: ["Segurou.", "A v2 confere o dono antes de responder. Ela nem conta que a conta 200 existe."],
  sessao: "sessão: ana (cliente 1)",
  comSinal: "Com sinal",
  semSinal: "Sem sinal",
  saga: {
    criado: "Pedido criado", reserva: "Reserva 1 unidade", aprova: "Aprova R$\u00a024,90", baixa: "Baixa a reserva",
    confirmado: "Pedido confirmado", recusa: "Recusa R$\u00a07,40", devolve: "Devolve a unidade", cancelado: "Pedido cancelado",
  },
  prazo: (dias, motivo) => `Corrigir em ${dias} dias. Motivo: ${motivo}.`,
  motivos: {
    kev: "explorada de verdade (catálogo KEV da CISA)", critica: "severidade crítica",
    provavel: (epss) => `EPSS ${epss}%, exploração provável`, alta: "severidade alta",
    acima: (epss) => `EPSS ${epss}%, acima da média`, media: "severidade média", baixa: "severidade baixa ou não informada",
  },
  modelos: ["Modelo completo", "Jaccard menos a correção", "Modelo sem ver a correção", "Jaccard", "Clone exato"],
  efeitoDoCorte: ["Calotes evitados", "Bons pagadores recusados", "Calote entre os aprovados"],
  pulsoFirme: "Sinal firme.",
  pulsoFraco: "Pouca luz. Prefiro não mostrar número.",
  copiado: "E-mail copiado",
  copieAcima: "Selecione o e-mail abaixo",
  jogoCarregando: "Carregando o jogo",
  jogarDeNovo: "Jogar novamente",
  jogoVida: "Vida",
  jogoMoedas: "Moedas",
  jogo: {
    impulso: "Você lembrou do impulso: Shift no teclado ou o botão Impulso no celular.",
    fragmento: "Um pedaço da memória de Kaida.",
    vida: "Sua vida aumentou.",
    descanso: "Descansou. Se cair, volta para cá.",
    ferida: "Você se feriu.",
    acertou: "Acertou o javali.",
    derrotou: "Javali derrotado.",
    morreu: "Kaida caiu. Voltando ao último descanso.",
    beirada: "O caminho acaba aqui. Volte e pegue as moedas que faltam.",
    venceu: "Você pegou todas as moedas e venceu! O resto do vale está no jogo completo. No teclado, R joga de novo.",
  },
};

const en: Frases = {
  decimal: ".",
  bancoVazou: ["It leaked.", "v1 checks that Ana signed in, but not that the account is hers. Now ask v2."],
  bancoSegurou: ["It held.", "v2 checks the owner before answering. It does not even say account 200 exists."],
  sessao: "session: ana (customer 1)",
  comSinal: "Signal on",
  semSinal: "No signal",
  saga: {
    criado: "Order created", reserva: "Holds 1 unit", aprova: "Approves R$\u00a024.90", baixa: "Uses the held unit",
    confirmado: "Order confirmed", recusa: "Declines R$\u00a07.40", devolve: "Returns the unit", cancelado: "Order canceled",
  },
  prazo: (dias, motivo) => `Fix within ${dias} days. Reason: ${motivo}.`,
  motivos: {
    kev: "exploited for real (CISA KEV catalog)", critica: "critical severity",
    provavel: (epss) => `EPSS ${epss}%, exploitation is likely`, alta: "high severity",
    acima: (epss) => `EPSS ${epss}%, above average`, media: "medium severity", baixa: "low severity or none given",
  },
  modelos: ["Full model", "Jaccard minus the fix", "Model without seeing the fix", "Jaccard", "Exact clone"],
  efeitoDoCorte: ["Defaults avoided", "Good payers turned down", "Defaults among those approved"],
  pulsoFirme: "Steady signal.",
  pulsoFraco: "Too dark. I would rather not show a number.",
  copiado: "E-mail copied",
  copieAcima: "Select the e-mail below",
  jogoCarregando: "Loading the game",
  jogarDeNovo: "Play again",
  jogoVida: "Health",
  jogoMoedas: "Coins",
  jogo: {
    impulso: "You remembered the dash: Shift on a keyboard or the Dash button on a phone.",
    fragmento: "A piece of Kaida's memory.",
    vida: "Your health went up.",
    descanso: "You rested. If you fall, you come back here.",
    ferida: "You got hurt.",
    acertou: "You hit the boar.",
    derrotou: "Boar defeated.",
    morreu: "Kaida fell. Going back to the last rest.",
    beirada: "The path ends here. Go back and collect the coins you missed.",
    venceu: "You got every coin and won! The rest of the valley is in the full game. On a keyboard, R plays again.",
  },
};

const es: Frases = {
  decimal: ",",
  bancoVazou: ["Se filtró.", "La v1 revisa que Ana haya entrado, pero no que la cuenta sea suya. Ahora pide en la v2."],
  bancoSegurou: ["Resistió.", "La v2 revisa al dueño antes de responder. Ni siquiera dice que la cuenta 200 existe."],
  sessao: "sesión: ana (cliente 1)",
  comSinal: "Con señal",
  semSinal: "Sin señal",
  saga: {
    criado: "Pedido creado", reserva: "Reserva 1 unidad", aprova: "Aprueba R$\u00a024,90", baixa: "Descuenta la reserva",
    confirmado: "Pedido confirmado", recusa: "Rechaza R$\u00a07,40", devolve: "Devuelve la unidad", cancelado: "Pedido cancelado",
  },
  prazo: (dias, motivo) => `Corregir en ${dias} días. Motivo: ${motivo}.`,
  motivos: {
    kev: "explotada de verdad (catálogo KEV de CISA)", critica: "severidad crítica",
    provavel: (epss) => `EPSS ${epss}%, explotación probable`, alta: "severidad alta",
    acima: (epss) => `EPSS ${epss}%, por encima de la media`, media: "severidad media", baixa: "severidad baja o no informada",
  },
  modelos: ["Modelo completo", "Jaccard menos la corrección", "Modelo sin ver la corrección", "Jaccard", "Clon exacto"],
  efeitoDoCorte: ["Impagos evitados", "Buenos pagadores rechazados", "Impagos entre los aprobados"],
  pulsoFirme: "Señal firme.",
  pulsoFraco: "Poca luz. Prefiero no mostrar un número.",
  copiado: "Correo copiado",
  copieAcima: "Selecciona el correo de abajo",
  jogoCarregando: "Cargando el juego",
  jogarDeNovo: "Jugar de nuevo",
  jogoVida: "Vida",
  jogoMoedas: "Monedas",
  jogo: {
    impulso: "Recordaste el impulso: Shift en el teclado o el botón Impulso en el celular.",
    fragmento: "Un pedazo de la memoria de Kaida.",
    vida: "Tu vida aumentó.",
    descanso: "Descansaste. Si caes, vuelves aquí.",
    ferida: "Te heriste.",
    acertou: "Golpeaste al jabalí.",
    derrotou: "Jabalí derrotado.",
    morreu: "Kaida cayó. Volviendo al último descanso.",
    beirada: "El camino termina aquí. Vuelve y recoge las monedas que faltan.",
    venceu: "¡Recogiste todas las monedas y ganaste! El resto del valle está en el juego completo. En el teclado, R juega de nuevo.",
  },
};

export function frasesDoIdioma(lang: string): Frases {
  if (lang.startsWith("en")) return en;
  if (lang.startsWith("es")) return es;
  return pt;
}

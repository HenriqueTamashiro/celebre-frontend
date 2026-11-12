import type { Celebration, CelebrationType } from "../services/celebrations";

/** Emoji e nome de cada tipo — os mesmos usados nos cards do Teams. */
export const TYPE_INFO: Record<CelebrationType, { emoji: string; label: string }> = {
  BIRTHDAY: { emoji: "🎂", label: "Aniversário" },
  WORK_ANNIVERSARY: { emoji: "🏆", label: "Tempo de casa" },
  CUSTOM: { emoji: "📅", label: "Data especial" },
};

/** Pessoa (aniversários) ou título (datas especiais). */
export function displayName(celebration: Celebration): string {
  return (celebration.type === "CUSTOM" ? celebration.title : celebration.personName) ?? "—";
}

/** { day: 5, month: 3 } → "05/03" */
export function dayMonth(celebration: Pick<Celebration, "day" | "month">): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(celebration.day)}/${pad(celebration.month)}`;
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** { day: 15, month: 10 } → "15 out" (formato do mockup). */
export function shortDate(celebration: Pick<Celebration, "day" | "month">): string {
  return `${celebration.day} ${MONTHS[celebration.month - 1]}`;
}

/** "Marina Costa" → "MC"; "Fundação" → "FU". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const letters = words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[words.length - 1][0];
  return letters.toUpperCase();
}

/** 0 → "hoje", 1 → "amanhã", 5 → "em 5 dias" */
export function relativeDays(days: number): string {
  if (days === 0) return "hoje";
  return days === 1 ? "amanhã" : `em ${days} dias`;
}

/** O agendador roda de hora em hora nesta janela (CELEBRE_ANNOUNCEMENT_CRON = "0 0 9-18 * * *"). */
const FIRST_ROUND_HOUR = 9;
const LAST_ROUND_HOUR = 18;

/** 2026-11-09T16:00:01Z → "13:00" (no fuso do navegador). */
export function timeOf(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

/**
 * Quando o card sai (ou saiu):
 *   já publicada          → "publicado hoje às 13:00"
 *   hoje, antes das 18h   → "hoje, na próxima rodada (até 18h)"
 *   hoje, depois das 18h  → "hoje, mas a última rodada (18h) já passou"
 *   outro dia             → "amanhã, a partir das 9h"
 */
export function publishLabel(item: { daysUntil: number; announcedAt: string | null }, now = new Date()): string {
  if (item.announcedAt) return `publicado hoje às ${timeOf(item.announcedAt)}`;
  if (item.daysUntil > 0) return `${relativeDays(item.daysUntil)}, a partir das ${FIRST_ROUND_HOUR}h`;
  return now.getHours() < LAST_ROUND_HOUR
    ? `hoje, na próxima rodada (até ${LAST_ROUND_HOUR}h)`
    : `hoje, mas a última rodada (${LAST_ROUND_HOUR}h) já passou`;
}

/** Saudação pela hora local: 9h → "Bom dia", 15h → "Boa tarde", 20h → "Boa noite". */
export function greeting(hour = new Date().getHours()): string {
  if (hour < 12) return "Bom dia";
  return hour < 18 ? "Boa tarde" : "Boa noite";
}

const yearsLabel = (n: number) => (n === 1 ? "1 ano" : `${n} anos`);

/**
 * Detalhe exibido nas listas: "6 anos de casa" no tempo de empresa.
 * Para aniversários a idade NUNCA aparece (dado pessoal).
 * @param onYear ano em que a data vai acontecer (ex.: 2026)
 */
export function detail(celebration: Celebration, onYear: number): string {
  const years = celebration.year === null ? null : onYear - celebration.year;
  if (celebration.type === "WORK_ANNIVERSARY" && years !== null && years > 0) {
    return `${yearsLabel(years)} de casa`;
  }
  if (celebration.type === "CUSTOM" && years !== null && years > 0) return yearsLabel(years);
  return TYPE_INFO[celebration.type].label;
}

/** Marcador da frase personalizada: o card troca pelos anos daquele ano ("5 anos"). */
export const YEARS_PLACEHOLDER = "{anos}";

/**
 * Texto padrão para o formulário, com {anos} no lugar do número (para servir todo ano).
 * Ex.: ("WORK_ANNIVERSARY", "Fernanda Lima") → "Hoje Fernanda Lima completa {anos} de empresa! ..."
 */
export function defaultHeadline(type: CelebrationType, name: string, hasYear: boolean): string {
  const who = name.trim() || "…";
  switch (type) {
    case "BIRTHDAY":
      return `Hoje é aniversário de ${who}! 🎉 Deixe seus parabéns aqui na conversa.`;
    case "WORK_ANNIVERSARY":
      return `Hoje ${who} completa ${YEARS_PLACEHOLDER} de empresa! Obrigado por fazer parte do time. 👏`;
    case "CUSTOM":
      return hasYear ? `Hoje celebramos ${YEARS_PLACEHOLDER} de ${who}! 🎉` : `Hoje é dia de ${who}! 🎉`;
  }
}

/**
 * Texto que o bot publica no Teams no dia — espelha o CelebrationAnnouncementCard do backend
 * (src/modules/bot/cards/celebration-announcement.card.ts). Se mudar lá, mude aqui.
 * Com frase personalizada, é ela (com {anos} já trocado); senão, o texto padrão.
 */
export function announcementPreview(celebration: Celebration, onYear: number): string {
  const name = displayName(celebration);
  const years = celebration.year === null ? null : onYear - celebration.year;
  if (celebration.headline) {
    return years === null
      ? celebration.headline
      : celebration.headline.replaceAll(YEARS_PLACEHOLDER, yearsLabel(years));
  }
  switch (celebration.type) {
    case "BIRTHDAY":
      return `Hoje é aniversário de ${name}! 🎉 Deixe seus parabéns aqui na conversa.`;
    case "WORK_ANNIVERSARY":
      if (years === null || years < 0) return "A data de admissão ainda não chegou — nada será anunciado.";
      return years === 0
        ? `Hoje é o primeiro dia de ${name} com a gente! Deem as boas-vindas. 🎈`
        : `Hoje ${name} completa ${yearsLabel(years ?? 0)} de empresa! Obrigado por fazer parte do time. 👏`;
    case "CUSTOM":
      return years !== null && years > 0
        ? `Hoje celebramos ${yearsLabel(years)} de ${name}! 🎉`
        : `Hoje é dia de ${name}! 🎉`;
  }
}

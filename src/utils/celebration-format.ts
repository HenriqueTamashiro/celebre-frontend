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

/** 2026-11-09T16:00:01Z → "13:00" (no fuso do navegador). */
export function timeOf(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

/**
 * Quando sai (ou saiu) no Teams:
 *   já publicada → "publicado às 09:01"
 *   outro dia    → "amanhã, às 09:00"
 *   hoje         → "hoje, às 14:30"
 */
export function publishLabel(item: { daysUntil: number; time: string; postedAt: string | null }): string {
  if (item.postedAt) return `publicado às ${timeOf(item.postedAt)}`;
  return `${relativeDays(item.daysUntil)}, às ${item.time}`;
}

/** Saudação pela hora local: 9h → "Bom dia", 15h → "Boa tarde", 20h → "Boa noite". */
export function greeting(hour = new Date().getHours()): string {
  if (hour < 12) return "Bom dia";
  return hour < 18 ? "Boa tarde" : "Boa noite";
}

/**
 * Link da Agenda já aberta num item: "/agenda?dia=2026-12-11&item=<key>" → a semana de
 * 11/12, com a janela daquele item aberta.
 */
export function agendaLinkOf(item: { date: string; key: string }): string {
  return `/agenda?${new URLSearchParams({ dia: item.date, item: item.key }).toString()}`;
}

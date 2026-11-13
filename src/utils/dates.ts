/**
 * Datas do Celebre. Três formatos convivem:
 * - banco/API:   "1993-11-17", ou "--11-17" quando o ano não é conhecido (só aniversário);
 * - digitado:    "17/11/1993" ou "17/11";
 * - dia da agenda (ISO): "2026-11-17", sempre com ano.
 */

const pad = (value: number) => String(value).padStart(2, "0");

export const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
export const MONTHS_SHORT = MONTHS.map((month) => month.slice(0, 3));
export const WEEKDAYS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
export const WEEKDAYS_SHORT = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];

function isValidDate(day: number, month: number, year: number | null): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  if (year !== null && (year < 1900 || year > 2200)) return false;
  // Dia 0 do mês seguinte = último dia do mês. Sem ano, 2024 (bissexto) aceita 29/02.
  return day <= new Date(year ?? 2024, month, 0).getDate();
}

/** "1993-11-17" → "17/11/1993"; "--11-17" → "17/11"; vazio → "" */
export function storageToText(value: string | null | undefined): string {
  const match = /^(\d{4}|-)-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return "";
  const [, year, month, day] = match;
  return year === "-" ? `${day}/${month}` : `${day}/${month}/${year}`;
}

/**
 * Formata a data enquanto a pessoa digita, colocando as barras sozinho:
 *   "1"        → "1"            "17"       → "17/"
 *   "1711"     → "17/11/"       "17111993" → "17/11/1993"
 *   "1/2"      → "01/02"        (barra digitada depois de 1 dígito completa com zero)
 *   "1993-11-17" (colado)       → "17/11/1993"
 * Apagando (`previous` mais longo), não recoloca a barra do fim, senão o Backspace "travaria".
 */
export function formatDateTyping(raw: string, previous: string): string {
  const iso = /^\s*(\d{4})-(\d{2})-(\d{2})\s*$/.exec(raw);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;

  const deleting = raw.length < previous.length;
  // Dia e mês fechados com uma barra digitada ganham o zero: "1/" → "01/".
  const parts = raw.replace(/[^\d/.-]/g, "").split(/[/.-]/);
  const closed = parts.slice(0, -1).map((part, index) => (index < 2 && part.length === 1 ? `0${part}` : part));
  const digits = [...closed, parts[parts.length - 1]].join("").replace(/\D/g, "").slice(0, 8);

  if (digits.length < 2) return digits;
  const day = digits.slice(0, 2);
  if (digits.length === 2) return deleting ? day : `${day}/`;
  const dayMonth = `${day}/${digits.slice(2, 4)}`;
  if (digits.length < 4) return dayMonth;
  if (digits.length === 4) return deleting ? dayMonth : `${dayMonth}/`;
  return `${dayMonth}/${digits.slice(4)}`;
}

/** "17/11/1993" → "1993-11-17"; "17/11" → "--11-17"; vazio → ""; inválido → null */
export function textToStorage(text: string): string | null {
  // "17/11/" (a barra que a formatação acabou de pôr) vale como "17/11".
  const value = text.trim().replace(/\/$/, "");
  if (!value) return "";
  const match = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(value);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = match[3] ? Number(match[3]) : null;
  if (!isValidDate(day, month, year)) return null;
  return `${year === null ? "-" : year}-${pad(month)}-${pad(day)}`;
}

/** "1993-11-17" (do <input type="date">) → "17/11/1993" */
export function isoToText(iso: string): string {
  return storageToText(iso);
}

/** "17/11/1993" → "1993-11-17" para o <input type="date">; sem ano ou inválido → "" */
export function textToIso(text: string): string {
  const stored = textToStorage(text);
  return stored && !stored.startsWith("-") ? stored : "";
}

/** Date (local) → "2026-11-17" */
export function toIso(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "2026-11-17" → Date local, à meia-noite */
export function fromIso(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/** Domingo da semana da data (o calendário começa no domingo). */
export function startOfWeek(date: Date): Date {
  return addDays(new Date(date.getFullYear(), date.getMonth(), date.getDate()), -date.getDay());
}

/** "2026-11-17" → "terça-feira, 17 de novembro" */
export function longDate(iso: string): string {
  const date = fromIso(iso);
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} de ${MONTHS[date.getMonth()]}`;
}

/** "2026-11-17" → "17 nov" */
export function shortDate(iso: string): string {
  const date = fromIso(iso);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

/** 1 → "1 ano", 6 → "6 anos" */
export function yearsLabel(years: number): string {
  return years === 1 ? "1 ano" : `${years} anos`;
}

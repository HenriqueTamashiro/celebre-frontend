/**
 * Formatação automática dos campos do painel. Cada função recebe o que a pessoa digitou
 * e devolve o texto arrumado, sem mudar o sentido. (Datas: formatDateTyping, em dates.ts.)
 */

/** "  Ana   Paula " → "Ana Paula" */
export function collapseSpaces(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** Partículas que ficam em minúsculas no meio de um nome. */
const NAME_PARTICLES = new Set(["da", "das", "de", "di", "do", "dos", "du", "e", "van", "von", "del", "la"]);

/**
 * Corrige maiúsculas só quando o nome veio todo minúsculo ou todo maiúsculo; se a pessoa
 * já usou maiúsculas de propósito ("McDonald", "João DE Souza"), fica como está.
 *   "beatriz da silva"  → "Beatriz da Silva"
 *   "CAIO FERRAZ"       → "Caio Ferraz"
 *   "ana-paula d'ávila" → "Ana-Paula D'Ávila"
 */
export function formatPersonName(text: string): string {
  const name = collapseSpaces(text);
  const hasLetters = /\p{L}/u.test(name);
  if (!hasLetters || (name !== name.toLowerCase() && name !== name.toUpperCase())) return name;

  return name
    .toLowerCase()
    .split(" ")
    .map((word, index) =>
      index > 0 && NAME_PARTICLES.has(word)
        ? word
        : word.replace(/(^|[-'’])(\p{L})/gu, (_, separator: string, letter: string) => separator + letter.toUpperCase()),
    )
    .join(" ");
}

/**
 * O campo de emoji guarda um emoji só. Ao digitar/escolher outro, fica o último
 * (o novo), e não "🎂🎉". Intl.Segmenter separa por grafema: 👩‍💻 e ✊🏿 contam como um.
 */
export function lastGrapheme(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (typeof Intl.Segmenter !== "function") return trimmed;
  const graphemes = [...new Intl.Segmenter("pt-BR", { granularity: "grapheme" }).segment(trimmed)];
  return graphemes[graphemes.length - 1]?.segment ?? trimmed;
}

/** Enquanto digita "Só marcos": só números, vírgulas e espaços. */
export function milestonesTyping(text: string): string {
  return text.replace(/[^\d,\s]/g, "");
}

/** Ao sair de "Só marcos": "10 5,5,, 15" → "5, 10, 15" (sem repetidos, em ordem). */
export function formatMilestones(text: string): string {
  const numbers = (text.match(/\d+/g) ?? []).map(Number).filter((value) => value >= 1 && value <= 100);
  return [...new Set(numbers)].sort((a, b) => a - b).join(", ");
}

/** Número inteiro dentro dos limites: "" ou "abc" → min; 150 com max 100 → 100. */
export function clampInteger(value: string, min: number, max: number): number {
  const number = Math.trunc(Number(value));
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, number));
}

/** Nome de coluna extra: sem { e } (quebrariam o marcador {Nome da coluna}). */
export function fieldNameTyping(text: string): string {
  return text.replace(/[{}]/g, "").replace(/\s{2,}/g, " ");
}

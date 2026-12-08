/**
 * Formatação das mensagens: o subconjunto de Markdown que o card do Teams mostra.
 *   **negrito**   _itálico_   "- item" (lista)   "1. item" (lista numerada)
 *
 * As funções recebem o texto + a seleção do campo e devolvem o texto novo + a seleção
 * nova (para o cursor continuar no lugar certo).
 */

export type InlineFormat = "bold" | "italic";
export type ListFormat = "bullets" | "numbers";
export type Format = InlineFormat | ListFormat;

export interface Edit {
  text: string;
  start: number;
  end: number;
}

const WRAPPERS: Record<InlineFormat, string> = { bold: "**", italic: "_" };

/** "- item", "* item", "• item" ou "1. item" / "1) item". */
const LIST_LINE = /^([ \t]*)([-*•]|\d{1,3}[.)])[ \t]+/;

export function applyFormat(text: string, start: number, end: number, format: Format): Edit {
  return format === "bold" || format === "italic"
    ? wrap(text, start, end, WRAPPERS[format])
    : toggleList(text, start, end, format);
}

/**
 * Põe (ou tira) `mark` em volta da seleção.
 *   wrap("Oi Ana", 3, 6, "**") → "Oi **Ana**"
 *   wrap("Oi **Ana**", 5, 8, "**") → "Oi Ana"            (já estava: tira)
 *   wrap("Oi ", 3, 3, "**") → "Oi ****", cursor no meio  (sem seleção)
 * Espaços nas pontas ficam de fora ("** Ana**" não vira negrito no Teams), e cada linha
 * é formatada sozinha: no card, cada linha é um bloco separado.
 */
function wrap(text: string, start: number, end: number, mark: string): Edit {
  const size = mark.length;

  // Já formatado em volta da seleção: tira.
  if (text.slice(start - size, start) === mark && text.slice(end, end + size) === mark) {
    return {
      text: text.slice(0, start - size) + text.slice(start, end) + text.slice(end + size),
      start: start - size,
      end: end - size,
    };
  }
  const selected = text.slice(start, end);
  // A seleção inclui as marcas: tira.
  if (selected.length >= size * 2 && selected.startsWith(mark) && selected.endsWith(mark)) {
    const inner = selected.slice(size, -size);
    return { text: text.slice(0, start) + inner + text.slice(end), start, end: start + inner.length };
  }
  if (start === end) {
    return { text: text.slice(0, start) + mark + mark + text.slice(end), start: start + size, end: start + size };
  }

  const formatted = selected
    .split("\n")
    .map((line) => {
      const match = /^(\s*)(.*?)(\s*)$/.exec(line)!;
      const [, before, body, after] = match;
      return body ? before + mark + body + mark + after : line;
    })
    .join("\n");
  return {
    text: text.slice(0, start) + formatted + text.slice(end),
    start,
    end: start + formatted.length,
  };
}

/**
 * Transforma as linhas da seleção em lista (ou volta a texto, se já forem essa lista).
 *   toggleList("bolo\ncafé", 0, 9, "numbers") → "1. bolo\n2. café"
 */
function toggleList(text: string, start: number, end: number, format: ListFormat): Edit {
  // A seleção vira linhas inteiras: do começo da 1ª linha ao fim da última.
  const from = text.lastIndexOf("\n", start - 1) + 1;
  const lineEnd = text.indexOf("\n", end > start && text[end - 1] === "\n" ? end - 1 : end);
  const to = lineEnd === -1 ? text.length : lineEnd;
  const lines = text.slice(from, to).split("\n");

  const isThisList = (line: string) => {
    const match = LIST_LINE.exec(line);
    if (!match) return false;
    return format === "bullets" ? /^[-*•]$/.test(match[2]) : /^\d/.test(match[2]);
  };
  const filled = lines.filter((line) => line.trim() !== "");
  const removing = filled.length > 0 && filled.every(isThisList);

  let number = 0;
  const changed = lines
    .map((line) => {
      const plain = line.replace(LIST_LINE, "$1");
      if (removing || line.trim() === "") return plain;
      number += 1;
      return (format === "bullets" ? "- " : `${number}. `) + plain.trimStart();
    })
    .join("\n");

  return {
    text: text.slice(0, from) + changed + text.slice(to),
    start: from,
    end: from + changed.length,
  };
}

/** Um pedaço de uma linha: texto simples, negrito ou itálico (podem se aninhar). */
export type Span =
  | { kind: "text"; text: string }
  | { kind: "bold" | "italic"; children: Span[] };

/** Uma linha da mensagem: `marker` é "•" ou "1." em itens de lista. */
export interface Line {
  marker: string | null;
  spans: Span[];
}

const INLINE =
  /\*\*(\S(?:.*?\S)?)\*\*|(?<![\p{L}\p{N}_])_(\S(?:.*?\S)?)_(?![\p{L}\p{N}_])/u;

/**
 * Lê a mensagem como o Teams mostra. Não gera HTML: quem desenha (FormattedText) usa
 * elementos do React, então um "<b>" digitado aparece como texto, sem virar tag.
 *   parseMessage("**Oi** _Ana_\n- bolo") →
 *   [{ marker: null, spans: [bold "Oi", " ", italic "Ana"] }, { marker: "•", spans: ["bolo"] }]
 */
export function parseMessage(text: string): Line[] {
  return text.split("\n").map((line) => {
    const match = LIST_LINE.exec(line);
    if (!match) return { marker: null, spans: parseInline(line) };
    const marker = /^\d/.test(match[2]) ? match[2].replace(")", ".") : "•";
    return { marker, spans: parseInline(line.slice(match[0].length)) };
  });
}

function parseInline(text: string): Span[] {
  const spans: Span[] = [];
  let rest = text;
  while (rest) {
    const match = INLINE.exec(rest);
    if (!match) {
      spans.push({ kind: "text", text: rest });
      break;
    }
    if (match.index > 0) spans.push({ kind: "text", text: rest.slice(0, match.index) });
    spans.push(
      match[1] !== undefined
        ? { kind: "bold", children: parseInline(match[1]) }
        : { kind: "italic", children: parseInline(match[2]) },
    );
    rest = rest.slice(match.index + match[0].length);
  }
  return spans;
}

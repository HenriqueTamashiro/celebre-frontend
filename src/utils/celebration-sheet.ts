import { readSheet } from "read-excel-file/browser";
import writeXlsxFile from "write-excel-file/browser";
import type { CelebrationType, ImportRow } from "../services/celebrations";

export const MAX_IMPORT_ROWS = 1000;

/** Cabeçalho do modelo, na ordem das colunas. */
const COLUMNS = ["Tipo", "Nome", "E-mail", "Data", "Título", "Mensagem"] as const;

type Column = "type" | "personName" | "email" | "date" | "title" | "message";

/** Cabeçalho da planilha (sem acento e minúsculo) → campo. */
const COLUMN_BY_HEADER: Record<string, Column> = {
  tipo: "type",
  nome: "personName",
  "e-mail": "email",
  email: "email",
  data: "date",
  titulo: "title",
  mensagem: "message",
};

/** Texto da coluna "Tipo" → tipo da API. O que não estiver aqui vai como veio e o backend recusa. */
const TYPE_BY_TEXT: Record<string, CelebrationType> = {
  aniversario: "BIRTHDAY",
  niver: "BIRTHDAY",
  "tempo de empresa": "WORK_ANNIVERSARY",
  "tempo de casa": "WORK_ANNIVERSARY",
  empresa: "WORK_ANNIVERSARY",
  admissao: "WORK_ANNIVERSARY",
  "data especial": "CUSTOM",
  especial: "CUSTOM",
  evento: "CUSTOM",
  birthday: "BIRTHDAY",
  work_anniversary: "WORK_ANNIVERSARY",
  custom: "CUSTOM",
};

/** " Aniversário " → "aniversario" */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ").trim().toLowerCase();
}

/** Baixa o modelo: aba "Datas" para preencher e aba "Instruções" com exemplos. */
export async function downloadTemplate(): Promise<void> {
  const header = COLUMNS.map((value) => ({ value, fontWeight: "bold" as const }));
  const columns = [{ width: 18 }, { width: 28 }, { width: 30 }, { width: 14 }, { width: 28 }, { width: 40 }];
  const instructions = [
    [{ value: "Como preencher", fontWeight: "bold" as const }],
    ["Preencha a aba Datas a partir da linha 2. Esta aba não é importada."],
    ["Tipo: Aniversário, Tempo de empresa ou Data especial."],
    ["Nome: obrigatório para Aniversário e Tempo de empresa."],
    ["E-mail (opcional): com o login Microsoft, a pessoa é @mencionada no card."],
    ["Data: 15/03, ou 15/03/1990. Tempo de empresa exige o ano de admissão."],
    ["Aniversário: o ano é ignorado, porque a idade nunca é exibida."],
    ["Título: obrigatório para Data especial."],
    [],
    [{ value: "Exemplos", fontWeight: "bold" as const }],
    [...COLUMNS],
    ["Aniversário", "Maria Silva", "maria.silva@empresa.com", "15/03", "", ""],
    ["Tempo de empresa", "João Souza", "joao.souza@empresa.com", "10/02/2020", "", "Obrigado por tudo!"],
    ["Data especial", "", "", "01/08/2010", "Fundação da empresa", ""],
  ];

  await writeXlsxFile([
    { sheet: "Datas", data: [header], columns, stickyRowsCount: 1 },
    { sheet: "Instruções", data: instructions, columns: [{ width: 80 }] },
  ]).toFile("modelo-celebre.xlsx");
}

/**
 * Lê a primeira aba da planilha e devolve uma linha para cada linha preenchida.
 * A validação de verdade é do backend; aqui só convertemos os valores das células.
 */
export async function readCelebrationSheet(file: File): Promise<ImportRow[]> {
  const [header = [], ...data] = await readSheet(file);
  const columns = header.map((cell) => COLUMN_BY_HEADER[normalize(String(cell ?? ""))]);
  if (!columns.includes("type") || !columns.includes("date")) {
    throw new Error('A primeira linha precisa ter as colunas do modelo, como "Tipo" e "Data".');
  }

  const rows: ImportRow[] = [];
  data.forEach((cells, index) => {
    if (cells.every((cell) => cell === null || String(cell).trim() === "")) return;

    const value = (column: Column) => cells[columns.indexOf(column)] ?? null;
    const text = (column: Column) => {
      const cell = value(column);
      return cell === null ? undefined : String(cell).trim() || undefined;
    };
    const typeText = text("type") ?? "";

    rows.push({
      line: index + 2, // +1 porque o índice começa em 0, +1 pelo cabeçalho
      type: TYPE_BY_TEXT[normalize(typeText)] ?? typeText,
      personName: text("personName"),
      email: text("email"),
      title: text("title"),
      message: text("message"),
      ...parseDate(value("date")),
    });
  });

  if (rows.length > MAX_IMPORT_ROWS) {
    throw new Error(`A planilha tem ${rows.length} linhas. Importe no máximo ${MAX_IMPORT_ROWS} por vez.`);
  }
  return rows;
}

/**
 * Célula de data do Excel (Date), número de série ou texto ("15/03", "15/03/1990", "1990-03-15").
 * O Excel guarda datas sem fuso; a biblioteca as entrega em UTC, por isso getUTC*.
 */
function parseDate(cell: unknown): { day?: number; month?: number; year?: number } {
  if (cell instanceof Date) {
    return { day: cell.getUTCDate(), month: cell.getUTCMonth() + 1, year: cell.getUTCFullYear() };
  }
  if (typeof cell === "number") {
    const EXCEL_EPOCH_OFFSET_DAYS = 25569; // 1900-01-00 → 1970-01-01
    return parseDate(new Date(Math.round((cell - EXCEL_EPOCH_OFFSET_DAYS) * 86_400_000)));
  }

  const text = String(cell ?? "").trim();
  const brazilian = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(text);
  if (brazilian) {
    const [, day, month, year] = brazilian;
    return { day: Number(day), month: Number(month), year: year ? Number(year) : undefined };
  }
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (iso) {
    const [, year, month, day] = iso;
    return { day: Number(day), month: Number(month), year: Number(year) };
  }
  return {}; // vazia ou não reconhecida: o backend responde "Informe a data"
}

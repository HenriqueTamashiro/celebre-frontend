import { readSheet } from "read-excel-file/browser";
import writeXlsxFile from "write-excel-file/browser";
import type { ImportRow } from "../services/employees";

export const MAX_IMPORT_ROWS = 1000;

/** Cabeçalho do modelo, na ordem das colunas. */
const COLUMNS = ["Nome", "E-mail", "Data de nascimento", "Admissão", "Cargo"] as const;

type Column = "name" | "email" | "birthDate" | "hireDate" | "jobTitle";

/** Cabeçalho da planilha (sem acento e minúsculo) → campo. */
const COLUMN_BY_HEADER: Record<string, Column> = {
  nome: "name",
  "e-mail": "email",
  email: "email",
  "data de nascimento": "birthDate",
  nascimento: "birthDate",
  aniversario: "birthDate",
  admissao: "hireDate",
  "data de admissao": "hireDate",
  cargo: "jobTitle",
};

/** " Data de Nascimento " → "data de nascimento" */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ").trim().toLowerCase();
}

/** Baixa o modelo: aba "Funcionários" para preencher e aba "Instruções" com exemplos. */
export async function downloadTemplate(): Promise<void> {
  const header = COLUMNS.map((value) => ({ value, fontWeight: "bold" as const }));
  const columns = [{ width: 30 }, { width: 32 }, { width: 20 }, { width: 14 }, { width: 30 }];
  const instructions = [
    [{ value: "Como preencher", fontWeight: "bold" as const }],
    ["Preencha a aba Funcionários a partir da linha 2. Esta aba não é importada."],
    ["Nome: obrigatório."],
    ["E-mail (opcional): com o login Microsoft, a pessoa é @mencionada nas celebrações."],
    ["Data de nascimento: 15/03/1990, ou 15/03 sem o ano. A idade nunca aparece nas mensagens."],
    ["Admissão: 10/02/2020, com o ano (é com ele que se contam os anos de casa)."],
    ["Cargo (opcional)."],
    [],
    [{ value: "Exemplos", fontWeight: "bold" as const }],
    [...COLUMNS],
    ["Maria Silva", "maria.silva@empresa.com", "15/03", "10/02/2020", "Analista de RH"],
    ["João Souza", "joao.souza@empresa.com", "22/10/1985", "01/08/2018", "Gerente de contas"],
  ];

  await writeXlsxFile([
    { sheet: "Funcionários", data: [header], columns, stickyRowsCount: 1 },
    { sheet: "Instruções", data: instructions, columns: [{ width: 90 }] },
  ]).toFile("modelo-funcionarios-celebre.xlsx");
}

/**
 * Lê a primeira aba e devolve uma linha para cada linha preenchida.
 * A validação de verdade é do backend; aqui só convertemos as células em texto.
 */
export async function readEmployeeSheet(file: File): Promise<ImportRow[]> {
  const [header = [], ...data] = await readSheet(file);
  const columns = header.map((cell) => COLUMN_BY_HEADER[normalize(String(cell ?? ""))]);
  if (!columns.includes("name")) {
    throw new Error('A primeira linha precisa ter as colunas do modelo, como "Nome" e "Admissão".');
  }

  const rows: ImportRow[] = [];
  data.forEach((cells, index) => {
    if (cells.every((cell) => cell === null || String(cell).trim() === "")) return;
    const cellOf = (column: Column) => (columns.includes(column) ? cells[columns.indexOf(column)] : null);
    const text = (column: Column) => {
      const cell = cellOf(column);
      return cell === null ? undefined : String(cell).trim() || undefined;
    };
    rows.push({
      line: index + 2, // +1 porque o índice começa em 0, +1 pelo cabeçalho
      name: text("name"),
      email: text("email"),
      jobTitle: text("jobTitle"),
      birthDate: dateText(cellOf("birthDate")),
      hireDate: dateText(cellOf("hireDate")),
    });
  });

  if (rows.length > MAX_IMPORT_ROWS) {
    throw new Error(`A planilha tem ${rows.length} linhas. Importe no máximo ${MAX_IMPORT_ROWS} por vez.`);
  }
  return rows;
}

/**
 * Célula de data → "15/03/1990". Aceita data do Excel (Date), número de série ou texto
 * ("15/03", "15/03/1990", "1990-03-15"). O Excel guarda datas sem fuso: getUTC*.
 */
function dateText(cell: unknown): string | undefined {
  const pad = (value: number) => String(value).padStart(2, "0");
  if (cell instanceof Date) {
    return `${pad(cell.getUTCDate())}/${pad(cell.getUTCMonth() + 1)}/${cell.getUTCFullYear()}`;
  }
  if (typeof cell === "number") {
    const EXCEL_EPOCH_OFFSET_DAYS = 25569; // 1900-01-00 → 1970-01-01
    return dateText(new Date(Math.round((cell - EXCEL_EPOCH_OFFSET_DAYS) * 86_400_000)));
  }
  const text = String(cell ?? "").trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return text || undefined; // "15/03" e "15/03/1990" vão como estão; o backend valida
}

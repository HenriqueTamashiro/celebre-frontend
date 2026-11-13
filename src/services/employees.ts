import { apiFetch } from "./api";
import { microsoftTokenHeader } from "./directory";

export type FieldType = "TEXT" | "DATE";

/** Coluna extra da tabela, criada pelo admin. Ex.: { name: "Hobby", type: "TEXT" } */
export interface EmployeeField {
  id: string;
  name: string;
  type: FieldType;
  position: number;
}

/**
 * Datas no formato da API: "1993-11-17", ou "--11-17" quando o ano não é conhecido.
 * `customFields`: { "<id do campo>": "fotografia" | "2024-03-01" }
 */
export interface Employee {
  id: string;
  name: string;
  email: string | null;
  aadObjectId: string | null;
  jobTitle: string | null;
  birthDate: string | null;
  hireDate: string | null;
  customFields: Record<string, string>;
}

export interface EmployeeTable {
  fields: EmployeeField[];
  employees: Employee[];
}

/** O que muda num cadastro/edição. Texto vazio ("") apaga o valor. */
export type EmployeeInput = Partial<{
  name: string;
  email: string;
  aadObjectId: string;
  jobTitle: string;
  birthDate: string;
  hireDate: string;
  customFields: Record<string, string>;
}>;

export const getEmployeeTable = (signal?: AbortSignal) => apiFetch<EmployeeTable>("/employees", { signal });

export const createEmployee = (input: EmployeeInput) =>
  apiFetch<Employee>("/employees", { method: "POST", body: input });

/** PATCH: só os campos enviados mudam (edição direto na tabela). */
export const updateEmployee = (id: string, input: EmployeeInput) =>
  apiFetch<Employee>(`/employees/${encodeURIComponent(id)}`, { method: "PATCH", body: input });

export const deleteEmployee = (id: string) =>
  apiFetch<void>(`/employees/${encodeURIComponent(id)}`, { method: "DELETE" });

export const createField = (name: string, type: FieldType) =>
  apiFetch<EmployeeField>("/employee-fields", { method: "POST", body: { name, type } });

export const renameField = (id: string, name: string) =>
  apiFetch<EmployeeField>(`/employee-fields/${encodeURIComponent(id)}`, { method: "PATCH", body: { name } });

export const deleteField = (id: string) =>
  apiFetch<void>(`/employee-fields/${encodeURIComponent(id)}`, { method: "DELETE" });

/** Uma linha da planilha. As datas vão como estão na célula: "15/03/1990" ou "15/03". */
export interface ImportRow {
  line: number;
  name?: string;
  email?: string;
  birthDate?: string;
  hireDate?: string;
  jobTitle?: string;
}

export type ImportRowStatus = "ok" | "duplicate" | "error";

export interface ImportResult {
  imported: boolean;
  created: number;
  duplicates: number;
  errors: number;
  rows: { line: number; label: string; status: ImportRowStatus; message: string | null; mention: boolean }[];
}

/** POST /employees/import. dryRun: true só confere; false grava. */
export async function importEmployees(rows: ImportRow[], dryRun: boolean): Promise<ImportResult> {
  // Sem sessão Microsoft (login por senha), importa sem @menção.
  const headers = await microsoftTokenHeader().catch(() => ({}));
  return apiFetch<ImportResult>("/employees/import", { method: "POST", headers, body: { dryRun, rows } });
}

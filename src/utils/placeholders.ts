import type { Employee, EmployeeField } from "../services/employees";
import { storageToText, yearsLabel } from "./dates";

/**
 * Marcadores do texto-base. Espelha o backend (celebrations/domain/message.ts e
 * employees/domain/employee-fields.ts): se mudar lá, mude aqui.
 */
const PLACEHOLDER = /\{([^{}\n]{1,60})\}/g;

/** Troca os {Marcadores} conhecidos; os desconhecidos ficam à vista (erro de digitação). */
export function fillPlaceholders(text: string, values: Record<string, string>): string {
  return text.replace(PLACEHOLDER, (whole, key: string) => (key in values ? values[key] : whole));
}

/** Marcadores de uma celebração de funcionário, na ordem dos botões. */
export function employeePlaceholders(fields: EmployeeField[]): string[] {
  return ["Nome", "PrimeiroNome", "Anos", "Data", "Data de Nascimento", "Admissão", "Cargo", ...fields.map((f) => f.name)];
}

export const NOTICE_PLACEHOLDERS = ["Título", "Anos", "Data"];

/**
 * Valores de exemplo com um funcionário de verdade, como o backend calcula no dia.
 * A Data de Nascimento sai sem o ano: a idade nunca aparece.
 */
export function employeeValues(
  employee: Employee,
  fields: EmployeeField[],
  extra: { years: number | null; date: string },
): Record<string, string> {
  const birth = storageToText(employee.birthDate);
  const values: Record<string, string> = {
    Nome: employee.name,
    PrimeiroNome: employee.name.trim().split(/\s+/)[0] ?? "",
    Anos: extra.years === null ? "" : yearsLabel(extra.years),
    Data: extra.date,
    "Data de Nascimento": birth.slice(0, 5),
    Admissão: storageToText(employee.hireDate),
    Cargo: employee.jobTitle ?? "",
  };
  for (const field of fields) {
    const value = employee.customFields[field.id] ?? "";
    values[field.name] = field.type === "DATE" ? storageToText(value) : value;
  }
  return values;
}

/** O valor guardado do campo de data escolhido ("birthDate", "hireDate" ou id de campo). */
export function dateValueOf(employee: Employee, dateField: string): string | null {
  if (dateField === "birthDate") return employee.birthDate;
  if (dateField === "hireDate") return employee.hireDate;
  return employee.customFields[dateField] ?? null;
}

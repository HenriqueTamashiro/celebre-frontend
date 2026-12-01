import { apiFetch } from "./api";

/** Um backup da tabela de funcionários. Ex.: { reason: "Antes de sincronizar com a Microsoft", employeeCount: 89 } */
export interface EmployeeBackup {
  id: string;
  reason: string;
  employeeCount: number;
  /** ISO. Ex.: "2026-12-01T21:59:11.824Z" */
  createdAt: string;
}

/** GET /employee-backups — os 20 mais recentes, do mais novo ao mais velho. */
export const listEmployeeBackups = (signal?: AbortSignal) =>
  apiFetch<EmployeeBackup[]>("/employee-backups", { signal });

/** POST /employee-backups — "Criar backup agora". */
export const createEmployeeBackup = () => apiFetch<EmployeeBackup>("/employee-backups", { method: "POST" });

/** POST /employee-backups/:id/restore — devolve o backup criado com a tabela de antes (para desfazer). */
export const restoreEmployeeBackup = (id: string) =>
  apiFetch<EmployeeBackup>(`/employee-backups/${id}/restore`, { method: "POST" });

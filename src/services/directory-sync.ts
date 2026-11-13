import { apiFetch } from "./api";
import { microsoftTokenHeader } from "./directory";

/** GET /directory-sync — a sincronização automática diária da empresa. */
export interface DirectorySyncStatus {
  enabled: boolean;
  /** false: falta configurar o servidor (credenciais do app) ou a empresa não tem tenant. */
  available: boolean;
  /** Última rodada automática (ISO). */
  syncedAt: string | null;
  /** null: a última rodada deu certo. */
  error: string | null;
}

/** new: entra na tabela · updated: completa campos vazios · excluded: foi apagada e não volta */
export type SyncRowStatus = "new" | "updated" | "excluded";

export interface SyncResult {
  synced: boolean;
  people: number;
  created: number;
  updated: number;
  /** Já estavam iguais (não aparecem em `rows`). */
  unchanged: number;
  /** true: sem a permissão User.Read.All, vieram só nome, e-mail e a @menção. */
  limited: boolean;
  rows: {
    personId: string;
    name: string;
    email: string;
    status: SyncRowStatus;
    /** Ex.: ["Admissão: 10/02/2020", "Cargo: Analista"] */
    changes: string[];
  }[];
}

export const getDirectorySync = (signal?: AbortSignal) => apiFetch<DirectorySyncStatus>("/directory-sync", { signal });

export const setDirectorySync = (enabled: boolean) =>
  apiFetch<DirectorySyncStatus>("/directory-sync", { method: "PUT", body: { enabled } });

/** POST /directory-sync/run. dryRun: true só mostra; false grava. Usa o login Microsoft de quem está no painel. */
export async function runDirectorySync(dryRun: boolean): Promise<SyncResult> {
  return apiFetch<SyncResult>("/directory-sync/run", {
    method: "POST",
    headers: await microsoftTokenHeader(),
    body: { dryRun },
  });
}

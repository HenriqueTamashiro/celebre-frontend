import { apiFetch } from "./api";
import { microsoftTokenHeader } from "./directory";

export type CelebrationType = "BIRTHDAY" | "WORK_ANNIVERSARY" | "CUSTOM";

/** Formato devolvido pelo backend em /celebrations. */
export interface Celebration {
  id: string;
  type: CelebrationType;
  typeLabel: string;
  title: string | null;
  personName: string | null;
  personAadObjectId: string | null;
  day: number;
  month: number;
  year: number | null;
  message: string | null;
  /** Frase principal escrita pelo admin. null = automática (IA ou texto padrão). */
  headline: string | null;
}

export interface UpcomingCelebration {
  date: string; // "2026-10-15"
  daysUntil: number;
  /** Só para datas de hoje: quando já saiu no Teams (ISO). null = ainda não publicada. */
  announcedAt: string | null;
  celebration: Celebration;
}

/** O que o formulário envia em POST/PUT. */
export interface CelebrationInput {
  type: CelebrationType;
  title?: string;
  personName?: string;
  personAadObjectId?: string;
  day: number;
  month: number;
  year?: number;
  message?: string;
  /** "" = voltar ao automático. */
  headline?: string;
}

/** Uma linha da planilha, já convertida. `line` é o número da linha no Excel. */
export interface ImportRow {
  line: number;
  type: string;
  personName?: string;
  email?: string;
  title?: string;
  day?: number;
  month?: number;
  year?: number;
  message?: string;
}

export type ImportRowStatus = "ok" | "duplicate" | "error";

export interface ImportResult {
  imported: boolean;
  created: number;
  duplicates: number;
  errors: number;
  rows: { line: number; label: string; status: ImportRowStatus; message: string | null; mention: boolean }[];
}

/**
 * POST /celebrations/import. dryRun: true só confere; false grava.
 * Com o login Microsoft, o backend acha as pessoas pelo e-mail para a @menção.
 */
export async function importCelebrations(rows: ImportRow[], dryRun: boolean): Promise<ImportResult> {
  // Sem sessão Microsoft (login por senha), importa sem @menção.
  const headers = await microsoftTokenHeader().catch(() => ({}));
  return apiFetch<ImportResult>("/celebrations/import", {
    method: "POST",
    headers,
    body: { dryRun, rows },
  });
}

export const listCelebrations = (signal?: AbortSignal) => apiFetch<Celebration[]>("/celebrations", { signal });

export const listUpcoming = (days: number, signal?: AbortSignal) =>
  apiFetch<UpcomingCelebration[]>(`/celebrations/upcoming?days=${days}`, { signal });

/** encodeURIComponent: o id vai na URL; nunca concatenamos texto cru no caminho. */
export const getCelebration = (id: string, signal?: AbortSignal) =>
  apiFetch<Celebration>(`/celebrations/${encodeURIComponent(id)}`, { signal });

export const createCelebration = (input: CelebrationInput) =>
  apiFetch<Celebration>("/celebrations", { method: "POST", body: input });

export const updateCelebration = (id: string, input: CelebrationInput) =>
  apiFetch<Celebration>(`/celebrations/${encodeURIComponent(id)}`, { method: "PUT", body: input });

export const deleteCelebration = (id: string) =>
  apiFetch<void>(`/celebrations/${encodeURIComponent(id)}`, { method: "DELETE" });

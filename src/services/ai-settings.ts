import { apiFetch } from "./api";

export interface AiModel {
  id: string;
  name: string;
  hint: string;
}

/** SHORT: 1 frase · MEDIUM: 2 a 3 frases · LONG: mensagem festiva de 4 a 6 linhas */
export type GreetingLength = "SHORT" | "MEDIUM" | "LONG";

/** panel: chave salva no painel · env: ANTHROPIC_API_KEY do servidor · none: sem chave */
export type AiKeySource = "panel" | "env" | "none";

/** GET /ai-settings. A API key nunca vem: só a dica, ex.: "sk-a••••1234". */
export interface AiSettings {
  enabled: boolean;
  model: string;
  models: AiModel[];
  length: GreetingLength;
  lengths: { id: GreetingLength; label: string; hint: string }[];
  instructions: string;
  tones: string[];
  defaultTones: string[];
  key: { source: AiKeySource; hint: string | null; problem: string | null };
  /** false: o servidor não tem CREDENTIALS_ENCRYPTION_KEY e não guarda chave pelo painel. */
  canStoreKey: boolean;
  lastSuccessAt: string | null;
  lastErrorAt: string | null;
  lastError: string | null;
  updatedAt: string | null;
}

/** PATCH /ai-settings: só os campos enviados mudam. */
export interface AiSettingsChange {
  enabled?: boolean;
  model?: string;
  length?: GreetingLength;
  instructions?: string;
  tones?: string[];
  apiKey?: string;
  removeApiKey?: boolean;
}

export type AiTestResult = { ok: true; model: string; text: string } | { ok: false; error: string };

export const getAiSettings = (signal?: AbortSignal) => apiFetch<AiSettings>("/ai-settings", { signal });

export const updateAiSettings = (change: AiSettingsChange) =>
  apiFetch<AiSettings>("/ai-settings", { method: "PATCH", body: change });

/** Gera uma frase de exemplo com a configuração SALVA. Cada teste é uma chamada paga. */
export const testAiSettings = () => apiFetch<AiTestResult>("/ai-settings/test", { method: "POST" });

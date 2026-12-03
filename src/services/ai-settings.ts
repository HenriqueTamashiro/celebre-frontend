import { apiFetch } from "./api";

export interface AiModel {
  id: string;
  name: string;
  hint: string;
}

/** SHORT: 1 frase · MEDIUM: 2 a 3 frases · LONG: mensagem festiva de 4 a 6 linhas */
export type GreetingLength = "SHORT" | "MEDIUM" | "LONG";

/** panel: chave salva no painel · env: variável do provedor no .env do servidor · none: sem chave */
export type AiKeySource = "panel" | "env" | "none";

export type AiProviderId = "anthropic" | "openai" | "azure" | "gemini" | "deepseek" | "mistral" | "openrouter";

export interface AiKeyStatus {
  source: AiKeySource;
  hint: string | null;
  problem: string | null;
  /** Só no Azure: endereço do recurso salvo (não é segredo). */
  endpoint: string | null;
}

/** Provedores com endereço próprio por empresa (Azure): o painel pede o endpoint. */
export interface AiEndpointInfo {
  envVar: string;
  placeholder: string;
  hint: string;
}

/** Um provedor de IA e a situação da chave DESTA empresa nele. */
export interface AiProvider {
  id: AiProviderId;
  name: string;
  /** Variável do .env usada quando não há chave salva no painel (ex.: OPENAI_API_KEY). */
  envVar: string;
  keyUrl: string;
  keyPlaceholder: string;
  /** Não nulo: o provedor precisa do endpoint do recurso junto com a chave. */
  endpoint: AiEndpointInfo | null;
  /** Sugestões; o primeiro é o padrão. Também dá para digitar outro ID. */
  models: AiModel[];
  key: AiKeyStatus;
}

/** GET /ai-settings. A API key nunca vem: só a dica, ex.: "sk-a••••1234". */
export interface AiSettings {
  enabled: boolean;
  /** Provedor em uso. `models` e `key` abaixo são os dele. */
  provider: AiProviderId;
  providers: AiProvider[];
  model: string;
  models: AiModel[];
  length: GreetingLength;
  lengths: { id: GreetingLength; label: string; hint: string }[];
  instructions: string;
  tones: string[];
  defaultTones: string[];
  key: AiKeyStatus;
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
  provider?: AiProviderId;
  model?: string;
  length?: GreetingLength;
  instructions?: string;
  tones?: string[];
  apiKey?: string;
  removeApiKey?: boolean;
  /** Só Azure: endereço do recurso. Vai com a apiKey ou sozinho. */
  endpoint?: string;
  /** De qual provedor são apiKey/removeApiKey. Sem ele: o `provider` enviado ou o em uso. */
  keyProvider?: AiProviderId;
}

export type AiTestResult = { ok: true; model: string; text: string } | { ok: false; error: string };

export const getAiSettings = (signal?: AbortSignal) => apiFetch<AiSettings>("/ai-settings", { signal });

export const updateAiSettings = (change: AiSettingsChange) =>
  apiFetch<AiSettings>("/ai-settings", { method: "PATCH", body: change });

/** Gera uma frase de exemplo com a configuração SALVA. Cada teste é uma chamada paga. */
export const testAiSettings = () => apiFetch<AiTestResult>("/ai-settings/test", { method: "POST" });

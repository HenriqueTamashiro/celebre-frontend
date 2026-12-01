import { getSession } from "./session";

/**
 * Erro de resposta da API. `message` vem do corpo que o backend devolve:
 * { "statusCode": 400, "message": "Data inválida: 31/04.", "error": "Bad Request" }
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Objeto que vira JSON no corpo da requisição. */
  body?: unknown;
  /** Cabeçalhos extras. Ex.: { "X-Microsoft-Token": "..." } */
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

/** Em dev, "/api" é repassado ao backend pelo proxy do Vite (ver vite.config.ts). */
const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

/**
 * Faz uma chamada à API já com JSON e com o token da sessão.
 *
 * Exemplo: apiFetch<Celebration[]>("/celebrations")
 *   → GET /api/celebrations  com  Authorization: Bearer <token>
 */
export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers({ ...options.headers, "Content-Type": "application/json" });
  const token = getSession();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  // 204 No Content (ex.: DELETE) não tem corpo para converter.
  return (response.status === 204 ? undefined : await response.json()) as T;
}

/** Endereço completo de um caminho da API. Ex.: apiUrl("/uploads/a/b.png") → "/api/uploads/a/b.png" */
export const apiUrl = (path: string) => `${API_BASE_URL}${path}`;

/**
 * Envio de arquivo (multipart). Sem "Content-Type": o navegador coloca o
 * "multipart/form-data; boundary=…" certo para o FormData.
 */
export async function apiUpload<T>(path: string, form: FormData): Promise<T> {
  const headers = new Headers();
  const token = getSession();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(apiUrl(path), { method: "POST", headers, body: form });
  if (!response.ok) {
    // 413: o servidor cortou o envio antes de ler (arquivo grande demais).
    if (response.status === 413) throw new ApiError(413, "A imagem pode ter no máximo 3 MB.");
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  return (await response.json()) as T;
}

/** `message` pode ser texto ou lista (erros de validação de vários campos). */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string | string[] };
    if (Array.isArray(body.message)) return body.message.join("\n");
    if (body.message) return body.message;
  } catch {
    // corpo vazio ou não-JSON: usa a mensagem genérica abaixo
  }
  return `Erro ${response.status}`;
}

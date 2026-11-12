import { apiFetch } from "./api";
import { getMicrosoftToken } from "./microsoft";

/** Pessoa da organização. `id` é o AAD Object ID usado na @menção do Teams. */
export interface DirectoryUser {
  id: string;
  name: string;
  email: string;
}

export class MicrosoftSessionError extends Error {}

/** Cabeçalho com o token Microsoft, exigido pelo backend para consultar o Graph. */
export async function microsoftTokenHeader(): Promise<Record<string, string>> {
  let token: string | null;
  try {
    token = await getMicrosoftToken();
  } catch {
    throw new MicrosoftSessionError("Sua sessão Microsoft expirou. Saia e entre novamente.");
  }
  if (!token) throw new MicrosoftSessionError("Entre com a conta Microsoft para buscar pessoas.");
  return { "X-Microsoft-Token": token };
}

/** GET /directory/users?search=maria */
export async function searchPeople(search: string, signal?: AbortSignal): Promise<DirectoryUser[]> {
  const query = new URLSearchParams({ search });
  return apiFetch<DirectoryUser[]>(`/directory/users?${query.toString()}`, {
    headers: await microsoftTokenHeader(),
    signal,
  });
}

/** Resposta de GET /directory/people. `truncated`: a organização tem mais de 999 pessoas. */
export interface DirectoryPeople {
  people: DirectoryUser[];
  truncated: boolean;
}

/** GET /directory/people — todas as pessoas da organização de quem está logado. */
export async function listPeople(signal?: AbortSignal): Promise<DirectoryPeople> {
  return apiFetch<DirectoryPeople>("/directory/people", {
    headers: await microsoftTokenHeader(),
    signal,
  });
}

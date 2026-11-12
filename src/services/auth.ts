import { apiFetch } from "./api";
import { clearSession, saveSession } from "./session";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "ADMIN";
  /** Opera o Celebre: vê o menu "Plataforma" (empresas e usuários de todas). */
  platformAdmin: boolean;
  organizationName: string;
}

/** POST /auth/login → guarda o token na sessão. */
export async function login(email: string, password: string): Promise<void> {
  clearSession();
  const { accessToken } = await apiFetch<{ accessToken: string }>("/auth/login", {
    method: "POST",
    body: { email: email.trim(), password },
  });
  saveSession(accessToken);
}

/** POST /auth/microsoft → troca o token da Microsoft pelo token do Celebre. */
export async function loginWithMicrosoft(microsoftToken: string): Promise<void> {
  clearSession();
  const { accessToken } = await apiFetch<{ accessToken: string }>("/auth/microsoft", {
    method: "POST",
    body: { accessToken: microsoftToken },
  });
  saveSession(accessToken);
}

/** GET /auth/me — quem sou eu, segundo o token. */
export function getProfile(signal?: AbortSignal): Promise<UserProfile> {
  return apiFetch<UserProfile>("/auth/me", { signal });
}

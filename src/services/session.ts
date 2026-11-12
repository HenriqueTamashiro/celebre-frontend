const SESSION_KEY = "celebre.accessToken";

/**
 * Guarda o token de acesso na aba atual (sessionStorage: some ao fechar a aba).
 * Ter o token aqui NÃO dá permissão a nada: quem decide é o backend, que valida a assinatura.
 */
export function getSession(): string | null {
  return sessionStorage.getItem(SESSION_KEY);
}

export function saveSession(token: string): void {
  sessionStorage.setItem(SESSION_KEY, token);
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

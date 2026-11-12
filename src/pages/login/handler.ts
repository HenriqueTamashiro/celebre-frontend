import { ApiError } from "../../services/api";

/** No login Microsoft, um 401 traz o motivo: ex.: a conta não tem acesso ao Celebre. */
export function microsoftLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 429) {
    return "Muitas tentativas. Aguarde um minuto e tente novamente.";
  }
  if (error instanceof ApiError && error.status < 500) return error.message;
  return "Não foi possível entrar com a Microsoft. Tente novamente.";
}

/** Traduz o erro do login numa frase para o usuário. */
export function loginErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) return "E-mail ou senha inválidos.";
  if (error instanceof ApiError && error.status === 429) {
    return "Muitas tentativas. Aguarde um minuto e tente novamente.";
  }
  if (error instanceof ApiError && error.status === 400) return error.message;
  return "Não foi possível entrar. Verifique a conexão e tente novamente.";
}

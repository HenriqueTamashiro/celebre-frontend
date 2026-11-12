import { AuthError } from "@azure/msal-browser";
import { ApiError } from "../../services/api";

/**
 * No login Microsoft, um 401 traz o motivo: ex.: a conta não tem acesso ao Celebre.
 *
 * Erros do MSAL (AuthError) vêm da própria Microsoft, antes de chamar o backend. O código
 * AADSTS (ex.: "AADSTS50011" = URI de redirecionamento não cadastrado) diz exatamente o que
 * ela recusou, então ele aparece na tela; os detalhes completos vão para o console.
 */
export function microsoftLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 429) {
    return "Muitas tentativas. Aguarde um minuto e tente novamente.";
  }
  if (error instanceof ApiError && error.status < 500) return error.message;
  if (error instanceof AuthError) {
    console.error("Login Microsoft falhou:", error.errorCode, error.errorMessage);
    const aadsts = /AADSTS\d+/.exec(error.errorMessage)?.[0];
    return `Não foi possível entrar com a Microsoft (${aadsts ?? error.errorCode}). Tente novamente.`;
  }
  console.error("Login Microsoft falhou:", error);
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

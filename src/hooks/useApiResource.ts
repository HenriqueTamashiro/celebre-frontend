import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../services/api";
import { clearSession } from "../services/session";

export type ResourceState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: T };

/**
 * Carrega dados da API e controla os três estados da tela: carregando, erro e sucesso.
 *
 * Uso: `const { state, reload } = useApiResource(listCelebrations);`
 *
 * IMPORTANTE: `load` precisa ser estável (função de módulo ou `useCallback`), senão o efeito
 * rodaria a cada renderização.
 */
export function useApiResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ResourceState<T>>({ status: "loading" });

  useEffect(() => {
    // AbortController cancela a requisição se o usuário sair da tela antes da resposta.
    const controller = new AbortController();
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: "success", data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) {
          clearSession();
          navigate("/login", { replace: true, state: { expired: true } });
          return;
        }
        setState({ status: "error", message: describeError(error) });
      });
    return () => controller.abort();
  }, [load, attempt, navigate]);

  function reload() {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  return { state, reload };
}

export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) return "Sua conta não tem permissão para isso.";
    if (error.status >= 500) return "O servidor teve um problema. Tente novamente.";
    return error.message;
  }
  return "Não foi possível falar com o servidor. Verifique a conexão.";
}

import type { ReactNode } from "react";
import type { ResourceState } from "../../hooks/useApiResource";
import { Button, ErrorText, Muted } from "../../styles/ui";

interface Props<T> {
  state: ResourceState<T>;
  onRetry: () => void;
  /** "Render prop": a página diz como desenhar os dados quando eles chegam. */
  children: (data: T) => ReactNode;
}

/** Mostra "Carregando…", o erro com botão de tentar de novo, ou o conteúdo. */
export default function LoadState<T>({ state, onRetry, children }: Props<T>) {
  if (state.status === "loading") return <Muted role="status">Carregando…</Muted>;
  if (state.status === "error") {
    return (
      <div role="alert">
        <ErrorText>{state.message}</ErrorText>
        <Button $variant="ghost" onClick={onRetry} style={{ marginTop: 12 }}>
          Tentar novamente
        </Button>
      </div>
    );
  }
  return <>{children(state.data)}</>;
}

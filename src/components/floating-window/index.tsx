import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import * as Style from "./styled";

const WIDTH = 400;
const MARGIN = 12;

interface Position {
  x: number;
  y: number;
}

interface Props {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Chave para lembrar onde a janela ficou (localStorage). */
  storageKey: string;
}

/** Lê/grava a posição: falhas (navegador privado, storage bloqueado) só fazem a janela abrir no canto. */
function loadPosition(key: string): Position | null {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null") as Position | null;
    return value && Number.isFinite(value.x) && Number.isFinite(value.y) ? value : null;
  } catch {
    return null;
  }
}

function savePosition(key: string, position: Position): void {
  try {
    localStorage.setItem(key, JSON.stringify(position));
  } catch {
    // sem localStorage: só não lembra a posição
  }
}

/** Mantém a janela inteira (ou quase) dentro da tela, mesmo se a tela diminuir. */
function clamp(position: Position, height: number): Position {
  const maxX = Math.max(MARGIN, window.innerWidth - WIDTH - MARGIN);
  const maxY = Math.max(MARGIN, window.innerHeight - Math.min(height, 120) - MARGIN);
  return {
    x: Math.min(Math.max(MARGIN, position.x), maxX),
    y: Math.min(Math.max(MARGIN, position.y), maxY),
  };
}

/**
 * Janela flutuante que fica por cima da página: arrasta-se pelo título, fecha no × ou com
 * Esc, e lembra onde ficou. No celular, vira um painel fixo embaixo (sem arrastar).
 *
 * Arrastar usa Pointer Events (mouse, toque e caneta) com setPointerCapture: o arraste
 * continua mesmo se o cursor sair da barra de título.
 */
export default function FloatingWindow({ title, onClose, children, storageKey }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  // Abre onde ficou da última vez (ou no canto direito), sempre dentro da tela atual.
  const [position, setPosition] = useState<Position>(() =>
    // y = 180: abaixo do cabeçalho da página, sem cobrir os botões de tamanho e navegação.
    clamp(loadPosition(storageKey) ?? { x: window.innerWidth - WIDTH - 32, y: 180 }, 0),
  );

  // Esc fecha; o foco vai para o × ao abrir (quem usa teclado já pode fechar).
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onResize = () => setPosition((current) => clamp(current, ref.current?.offsetHeight ?? 0));
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [onClose]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return; // o × não arrasta
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { dx: event.clientX - position.x, dy: event.clientY - position.y };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    setPosition(
      clamp(
        { x: event.clientX - drag.current.dx, y: event.clientY - drag.current.dy },
        ref.current?.offsetHeight ?? 0,
      ),
    );
  }

  function onPointerUp() {
    if (!drag.current) return;
    drag.current = null;
    savePosition(storageKey, position);
  }

  return (
    <Style.Window
      ref={ref}
      role="dialog"
      aria-modal="false"
      aria-labelledby="floating-window-title"
      style={{ left: position.x, top: position.y, width: WIDTH }}
    >
      <Style.TitleBar
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        title="Arraste para mover"
      >
        <Style.Grip aria-hidden>⠿</Style.Grip>
        <Style.Title id="floating-window-title">{title}</Style.Title>
        <Style.Close ref={closeRef} type="button" onClick={onClose} aria-label="Fechar">
          ×
        </Style.Close>
      </Style.TitleBar>
      <Style.Body>{children}</Style.Body>
    </Style.Window>
  );
}

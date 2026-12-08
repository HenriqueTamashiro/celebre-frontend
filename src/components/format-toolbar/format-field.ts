import type { KeyboardEvent } from "react";
import { applyFormat, type Format } from "../../utils/formatting";

/**
 * Aplica a formatação no campo e devolve o cursor/seleção para o lugar certo.
 * Não faz nada se o texto passaria do maxLength do campo.
 */
export function formatField(
  element: HTMLTextAreaElement,
  format: Format,
  onChange: (text: string) => void,
) {
  const edit = applyFormat(element.value, element.selectionStart, element.selectionEnd, format);
  if (element.maxLength > 0 && edit.text.length > element.maxLength) return;
  onChange(edit.text);
  // Depois do React atualizar o campo (próximo quadro), refaz a seleção.
  requestAnimationFrame(() => {
    element.focus();
    element.setSelectionRange(edit.start, edit.end);
  });
}

/** Atalhos no campo: Ctrl+B (negrito) e Ctrl+I (itálico); Cmd no Mac. */
export function formatShortcut(
  event: KeyboardEvent<HTMLTextAreaElement>,
  onChange: (text: string) => void,
) {
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
  const key = event.key.toLowerCase();
  if (key !== "b" && key !== "i") return;
  event.preventDefault();
  formatField(event.currentTarget, key === "b" ? "bold" : "italic", onChange);
}

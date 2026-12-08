import type { RefObject } from "react";
import type { Format } from "../../utils/formatting";
import { formatField } from "./format-field";
import * as Style from "./styled";

const BUTTONS: { format: Format; label: string; title: string; content: string }[] = [
  { format: "bold", label: "Negrito", title: "Negrito (Ctrl+B)", content: "B" },
  { format: "italic", label: "Itálico", title: "Itálico (Ctrl+I)", content: "I" },
  { format: "bullets", label: "Lista", title: "Lista com marcadores", content: "• Lista" },
  { format: "numbers", label: "Lista numerada", title: "Lista numerada", content: "1. Lista" },
];

/**
 * Botões de formatação de um campo de mensagem: **negrito**, _itálico_ e listas
 * (o que o card do Teams mostra). Fica DEPOIS do <textarea> dentro do <Field>: o <label>
 * aponta para o primeiro campo dentro dele, e ele tem que ser o texto, não um botão.
 */
export default function FormatToolbar({
  targetRef,
  onChange,
}: {
  targetRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (text: string) => void;
}) {
  return (
    <Style.Toolbar role="toolbar" aria-label="Formatação">
      {BUTTONS.map((button) => (
        <Style.FormatButton
          key={button.format}
          type="button"
          $format={button.format}
          title={button.title}
          aria-label={button.label}
          // mousedown: sem isto, o clique tira o foco do texto antes da formatação.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => targetRef.current && formatField(targetRef.current, button.format, onChange)}
        >
          {button.content}
        </Style.FormatButton>
      ))}
      <Style.Hint>
        **negrito** · _itálico_ · - lista
      </Style.Hint>
    </Style.Toolbar>
  );
}

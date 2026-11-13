import { useRef, type KeyboardEvent } from "react";
import { CalendarIcon } from "../icons";
import { formatDateTyping, isoToText, textToIso } from "../../utils/dates";
import * as Style from "./styled";

interface Props {
  /** Como aparece: "17/11/1993" ou "17/11". */
  text: string;
  onTextChange: (text: string) => void;
  /** Chamado ao sair do campo, no Enter e ao escolher no calendário. */
  onCommit?: (text: string) => void;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  "aria-label"?: string;
}

/**
 * Data digitada ("17/11/1993", ou "17/11" sem ano) com um botão que abre o calendário do
 * navegador. O calendário sempre devolve a data com ano; para tirar o ano, basta digitar.
 */
export default function DateInput({ text, onTextChange, onCommit, placeholder, invalid, disabled, ...rest }: Props) {
  const picker = useRef<HTMLInputElement>(null);

  function openPicker() {
    const input = picker.current;
    if (!input) return;
    input.value = textToIso(text);
    // showPicker() existe nos navegadores atuais; nos antigos, o foco já abre o calendário.
    if (typeof input.showPicker === "function") input.showPicker();
    else input.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") onCommit?.(text);
  }

  /** Ao sair: "17/11/" fica "17/11" (a barra do fim era só da digitação). */
  function onBlur() {
    const clean = text.replace(/\/$/, "");
    if (clean !== text) onTextChange(clean);
    onCommit?.(clean);
  }

  return (
    <Style.Wrapper $invalid={invalid}>
      <input
        type="text"
        inputMode="numeric"
        value={text}
        placeholder={placeholder ?? "dd/mm/aaaa"}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-label={rest["aria-label"]}
        maxLength={10}
        onChange={(event) => onTextChange(formatDateTyping(event.target.value, text))}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
      />
      <button type="button" onClick={openPicker} disabled={disabled} aria-label="Escolher no calendário">
        <CalendarIcon />
      </button>
      <input
        ref={picker}
        type="date"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          if (!event.target.value) return;
          const picked = isoToText(event.target.value);
          onTextChange(picked);
          onCommit?.(picked);
        }}
      />
    </Style.Wrapper>
  );
}

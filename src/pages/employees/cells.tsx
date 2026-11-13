import { useState } from "react";
import DateInput from "../../components/date-input";
import { storageToText, textToStorage } from "../../utils/dates";
import { collapseSpaces } from "../../utils/format";
import * as Style from "./styled";

interface TextCellProps {
  value: string;
  onSave: (value: string) => void;
  placeholder?: string;
  /** Não aceita vazio: volta ao valor anterior. */
  required?: boolean;
  /** Arruma o texto ao sair do campo (ex.: formatPersonName). Padrão: tira espaços extras. */
  format?: (text: string) => string;
  autoFocus?: boolean;
  "aria-label"?: string;
}

/**
 * Texto editável direto na tabela. Salva ao sair do campo ou no Enter, só se mudou;
 * Esc desfaz. Depois de salvar, a linha é redesenhada com o valor que voltou da API.
 */
export function TextCell({
  value,
  onSave,
  placeholder,
  required,
  autoFocus,
  format = collapseSpaces,
  ...rest
}: TextCellProps) {
  const [text, setText] = useState(value);

  function commit() {
    const next = format(text);
    setText(next); // mostra já arrumado, mesmo que não tenha mudado nada para salvar
    if (next === value.trim()) return;
    if (required && !next) {
      setText(value);
      return;
    }
    onSave(next);
  }

  return (
    <Style.CellInput
      value={text}
      placeholder={placeholder}
      autoFocus={autoFocus}
      aria-label={rest["aria-label"]}
      onChange={(event) => setText(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") setText(value);
      }}
    />
  );
}

interface DateCellProps {
  /** Valor guardado: "1993-11-17", "--11-17" ou null. */
  value: string | null;
  onSave: (stored: string) => void;
  placeholder?: string;
  /** Admissão: precisa do ano (é com ele que se contam os anos de casa). */
  requireYear?: boolean;
  "aria-label"?: string;
}

/** Data editável: "17/11/1993", ou "17/11" quando não se sabe o ano. Vazio apaga. */
export function DateCell({ value, onSave, placeholder, requireYear, ...rest }: DateCellProps) {
  const saved = storageToText(value);
  const [text, setText] = useState(saved);
  // Só mostra o erro depois de sair do campo: no meio da digitação ("17/") ainda não é uma data.
  const [checked, setChecked] = useState(false);
  const stored = textToStorage(text);
  const invalid = checked && (stored === null || (requireYear === true && stored.startsWith("-")));

  function commit(current: string) {
    setChecked(true);
    const next = textToStorage(current);
    if (next === null || (requireYear && next.startsWith("-"))) return; // fica vermelho até corrigir
    if (next === (value ?? "")) return;
    onSave(next);
  }

  return (
    <Style.DateCell title={invalid ? (requireYear ? "Use dd/mm/aaaa, com o ano." : "Use dd/mm/aaaa ou dd/mm.") : undefined}>
      <DateInput
        text={text}
        onTextChange={(next) => {
          setText(next);
          setChecked(false);
        }}
        onCommit={commit}
        invalid={invalid}
        placeholder={placeholder ?? "dd/mm/aaaa"}
        aria-label={rest["aria-label"]}
      />
    </Style.DateCell>
  );
}

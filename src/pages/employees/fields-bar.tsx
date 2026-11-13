import { useState, type FormEvent } from "react";
import { describeError } from "../../hooks/useApiResource";
import {
  createField,
  deleteField,
  renameField,
  type EmployeeField,
  type FieldType,
} from "../../services/employees";
import { Button, Card, ErrorText, Muted } from "../../styles/ui";
import { collapseSpaces, fieldNameTyping } from "../../utils/format";
import * as Style from "./styled";

const TYPE_LABEL: Record<FieldType, string> = { TEXT: "Texto", DATE: "Data" };

/**
 * Colunas extras da tabela ("Hobby", "Data da promoção"). Cada uma vira um marcador no
 * texto das celebrações ({Hobby}); as de data também podem ser o "campo de data" de uma.
 */
export default function FieldsBar({
  fields,
  onChange,
}: {
  fields: EmployeeField[];
  onChange: (fields: EmployeeField[]) => void;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState<FieldType>("TEXT");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function add(event: FormEvent) {
    event.preventDefault();
    const clean = collapseSpaces(name);
    if (!clean) return;
    setPending(true);
    setError("");
    try {
      onChange([...fields, await createField(clean, type)]);
      setName("");
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  async function rename(field: EmployeeField) {
    const next = window.prompt(
      `Novo nome para "${field.name}".\n\nAtenção: o marcador {${field.name}} nos textos das celebrações não muda sozinho.`,
      field.name,
    );
    const clean = next ? collapseSpaces(fieldNameTyping(next)) : "";
    if (!clean || clean === field.name) return;
    setError("");
    try {
      const saved = await renameField(field.id, clean);
      onChange(fields.map((item) => (item.id === saved.id ? saved : item)));
    } catch (caught) {
      setError(describeError(caught));
    }
  }

  async function remove(field: EmployeeField) {
    if (!window.confirm(`Remover a coluna "${field.name}"? Os valores dela somem da tabela.`)) return;
    setError("");
    try {
      await deleteField(field.id);
      onChange(fields.filter((item) => item.id !== field.id));
    } catch (caught) {
      setError(describeError(caught));
    }
  }

  return (
    <Card>
      <Style.FieldsHeader>
        <strong>Colunas extras</strong>
        <Muted>Viram marcadores no texto das celebrações. Ex.: uma coluna “Hobby” vira {"{Hobby}"}.</Muted>
      </Style.FieldsHeader>

      {fields.length > 0 && (
        <Style.FieldChips>
          {fields.map((field) => (
            <Style.FieldChip key={field.id}>
              <button type="button" onClick={() => void rename(field)} title="Renomear">
                {field.name}
              </button>
              <small>{TYPE_LABEL[field.type]}</small>
              <button type="button" onClick={() => void remove(field)} aria-label={`Remover ${field.name}`}>
                ×
              </button>
            </Style.FieldChip>
          ))}
        </Style.FieldChips>
      )}

      <Style.AddField onSubmit={(event) => void add(event)}>
        <input
          value={name}
          maxLength={60}
          placeholder="Ex.: Data da promoção"
          aria-label="Nome da nova coluna"
          onChange={(event) => setName(fieldNameTyping(event.target.value))}
        />
        <select value={type} onChange={(event) => setType(event.target.value as FieldType)} aria-label="Tipo">
          <option value="TEXT">Texto</option>
          <option value="DATE">Data</option>
        </select>
        <Button type="submit" $variant="ghost" disabled={pending || !name.trim()}>
          + Adicionar campo
        </Button>
      </Style.AddField>
      {error && <ErrorText role="alert">{error}</ErrorText>}
    </Card>
  );
}

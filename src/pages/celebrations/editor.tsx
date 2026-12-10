import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import ChannelSelect from "../../components/channel-select";
import MessageEditor from "../../components/message-editor";
import TimeSelect from "../../components/time-select";
import { describeError } from "../../hooks/useApiResource";
import type { AiSettings } from "../../services/ai-settings";
import {
  celebrationAiPrompt,
  createTemplate,
  deleteTemplate,
  previewCelebrationAi,
  updateTemplate,
  type CelebrationRule,
  type CelebrationTemplate,
  type CelebrationTemplateInput,
} from "../../services/celebrations";
import type { AnnouncementChannel } from "../../services/channels";
import type { Employee, EmployeeField } from "../../services/employees";
import { Button, Card, ErrorText, Field, FormRow, Muted, SectionTitle, Toggle } from "../../styles/ui";
import { addDays, fromIso, storageToText, toIso } from "../../utils/dates";
import { clampInteger, collapseSpaces, formatMilestones, lastGrapheme, milestonesTyping } from "../../utils/format";
import { companyStyle } from "../../utils/message-style";
import { dateValueOf, employeePlaceholders, employeeValues, fillPlaceholders } from "../../utils/placeholders";
import * as Style from "./styled";

const BLANK: CelebrationTemplateInput = {
  emoji: "✨",
  name: "Nova celebração",
  active: true,
  rule: "ANNUAL",
  dateField: "birthDate",
  minYears: 0,
  milestones: [],
  offsetDays: 0,
  channelId: null,
  time: "09:00",
  useAi: true,
  aiInstructions: null,
  aiPrompt: null,
  aiLength: "MEDIUM",
  aiTones: [],
  baseText: "✨ Hoje celebramos {Nome}!",
  mentions: [],
  imageFile: null,
};

interface Props {
  /** null: nova celebração. */
  template: CelebrationTemplate | null;
  fields: EmployeeField[];
  employees: Employee[];
  channels: AnnouncementChannel[];
  ai: AiSettings;
  onDirtyChange: (dirty: boolean) => void;
  onSaved: (template: CelebrationTemplate) => void;
  onDeleted: (id: string) => void;
}

/** Formulário de uma celebração: nome, quando postar, onde postar, a mensagem e o estilo da IA. */
export default function TemplateEditor({
  template,
  fields,
  employees,
  channels,
  ai,
  onDirtyChange,
  onSaved,
  onDeleted,
}: Props) {
  const initial: CelebrationTemplateInput = template ? withoutIds(template) : { ...BLANK, ...companyStyle(ai) };
  const [values, setValues] = useState(initial);
  const [milestonesText, setMilestonesText] = useState(initial.milestones.join(", "));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const dateFields = [
    { id: "birthDate", name: "Data de Nascimento" },
    { id: "hireDate", name: "Admissão" },
    ...fields.filter((field) => field.type === "DATE"),
  ];
  const dateFieldName = dateFields.find((field) => field.id === values.dateField)?.name ?? "data";

  function change(patch: Partial<CelebrationTemplateInput>) {
    setValues((current) => ({ ...current, ...patch }));
    setSavedAt(null);
    onDirtyChange(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const milestones = parseMilestones(milestonesText);
    if (milestones === null) {
      setError('Em "Só marcos", use números separados por vírgula. Ex.: 5, 10, 15.');
      return;
    }
    setPending(true);
    setError("");
    try {
      const input = {
        ...values,
        name: collapseSpaces(values.name),
        milestones,
        aiInstructions: values.aiInstructions?.trim() || null,
        aiPrompt: values.aiPrompt?.trim() || null,
      };
      setMilestonesText(milestones.join(", "));
      const result = template ? await updateTemplate(template.id, input) : await createTemplate(input);
      onSaved(result);
      setSavedAt(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!template || !window.confirm(`Excluir a celebração "${template.name}"? Ela some da Agenda.`)) return;
    setPending(true);
    setError("");
    try {
      await deleteTemplate(template.id);
      onDeleted(template.id);
    } catch (caught) {
      setError(describeError(caught));
      setPending(false);
    }
  }

  // Os marcos digitados valem na hora para o resumo e o exemplo, antes de salvar.
  const live = { ...values, milestones: parseMilestones(milestonesText) ?? [] };
  const example = exampleFor(live, employees, fields);
  const withDate = employees.filter((employee) => dateValueOf(employee, values.dateField)).length;

  return (
    <Card as="form" onSubmit={(event: FormEvent) => void save(event)} aria-label="Editar celebração">
      <Style.TopRow>
        <Field>
          Emoji
          <input
            value={values.emoji}
            maxLength={16}
            onChange={(event) => change({ emoji: lastGrapheme(event.target.value) })}
          />
        </Field>
        <Field>
          Nome
          <input
            value={values.name}
            maxLength={100}
            required
            onChange={(event) => change({ name: event.target.value })}
            onBlur={() => values.name !== collapseSpaces(values.name) && change({ name: collapseSpaces(values.name) })}
          />
        </Field>
        <Toggle>
          <input type="checkbox" checked={values.active} onChange={(event) => change({ active: event.target.checked })} />
          <span>
            <strong>{values.active ? "Ativa" : "Pausada"}</strong>
          </span>
        </Toggle>
      </Style.TopRow>

      <SectionTitle>Quando postar</SectionTitle>
      <FormRow $columns={4}>
        <Field>
          Regra
          <select value={values.rule} onChange={(event) => change({ rule: event.target.value as CelebrationRule })}>
            <option value="ANNUAL">Todo ano na data</option>
            <option value="AFTER_DAYS">Uma vez, dias depois da data</option>
          </select>
        </Field>
        <Field>
          Campo de data
          <select value={values.dateField} onChange={(event) => change({ dateField: event.target.value })}>
            {dateFields.map((field) => (
              <option key={field.id} value={field.id}>
                {field.name}
              </option>
            ))}
          </select>
        </Field>
        {values.rule === "ANNUAL" ? (
          <>
            <Field>
              A partir de (anos)
              <input
                type="number"
                min={0}
                max={100}
                value={values.minYears}
                onChange={(event) => change({ minYears: clampInteger(event.target.value, 0, 100) })}
              />
            </Field>
            <Field>
              Só marcos
              <input
                value={milestonesText}
                placeholder="5, 10, 15"
                inputMode="numeric"
                onChange={(event) => {
                  setMilestonesText(milestonesTyping(event.target.value));
                  change({});
                }}
                onBlur={() => setMilestonesText(formatMilestones(milestonesText))}
              />
            </Field>
          </>
        ) : (
          <Field>
            Dias depois
            <input
              type="number"
              min={0}
              max={3650}
              value={values.offsetDays}
              onChange={(event) => change({ offsetDays: clampInteger(event.target.value, 0, 3650) })}
            />
            <small>0 = no próprio dia (ex.: boas-vindas)</small>
          </Field>
        )}
      </FormRow>
      <Style.RuleSummary>
        {ruleSummary(live, dateFieldName)} · {withDate} de {employees.length} funcionário(s) têm {dateFieldName}{" "}
        preenchida.
      </Style.RuleSummary>

      <SectionTitle>Onde postar</SectionTitle>
      <FormRow $columns={3}>
        <ChannelSelect channels={channels} value={values.channelId} onChange={(channelId) => change({ channelId })} />
        <Field>
          Horário
          <TimeSelect value={values.time} onChange={(time) => change({ time })} />
        </Field>
      </FormRow>

      <MessageEditor
        values={values}
        onChange={change}
        placeholders={employeePlaceholders(fields)}
        example={example?.text ?? null}
        exampleHint={example ? `Com ${example.name}, em ${example.date}.` : undefined}
        ai={ai}
        // Sem ninguém com a data, o backend usa um nome de exemplo ("Maria Silva").
        aiRequest={{
          name: values.name.trim() || "Nova celebração",
          preset: template?.preset ?? null,
          baseText: values.baseText,
          aiInstructions: values.aiInstructions,
          aiPrompt: values.aiPrompt,
          aiLength: values.aiLength,
          aiTones: values.aiTones,
          mentions: values.mentions,
          values: example?.values ?? {},
          years: example?.years ?? null,
          date: example?.isoDate ?? null,
        }}
        onPreview={previewCelebrationAi}
        loadPrompt={celebrationAiPrompt}
      />

      {error && (
        <ErrorText role="alert" style={{ marginTop: 16 }}>
          {error}
        </ErrorText>
      )}
      <Style.Actions>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Salvar"}
        </Button>
        {template && !template.preset && (
          <Button type="button" $variant="danger" disabled={pending} onClick={() => void remove()}>
            Excluir
          </Button>
        )}
        <Link to="/agenda">Ver na agenda →</Link>
        {savedAt && <Muted>✓ Salvo às {savedAt}</Muted>}
        {template?.preset && <Muted>Celebração padrão: pode ser editada e pausada, mas não excluída.</Muted>}
      </Style.Actions>
    </Card>
  );
}

/** Só os campos editáveis (sem id e preset), no formato que a API recebe. */
function withoutIds(template: CelebrationTemplate): CelebrationTemplateInput {
  return {
    emoji: template.emoji,
    name: template.name,
    active: template.active,
    rule: template.rule,
    dateField: template.dateField,
    minYears: template.minYears,
    milestones: template.milestones,
    offsetDays: template.offsetDays,
    channelId: template.channelId,
    time: template.time,
    useAi: template.useAi,
    aiInstructions: template.aiInstructions,
    aiPrompt: template.aiPrompt,
    aiLength: template.aiLength,
    aiTones: template.aiTones,
    baseText: template.baseText,
    mentions: template.mentions,
    imageFile: template.imageFile,
  };
}

/** "5, 10, 15" → [5, 10, 15]; vazio → []; inválido → null */
function parseMilestones(text: string): number[] | null {
  const parts = text.split(/[,;\s]+/).filter(Boolean);
  const numbers = parts.map(Number);
  return numbers.every((value) => Number.isInteger(value) && value >= 1 && value <= 100) ? numbers : null;
}

/** Frase que explica a regra: "Todo ano na Admissão, a partir de 1 ano, só em 5, 10 e 15 anos". */
function ruleSummary(values: CelebrationTemplateInput, fieldName: string): string {
  if (values.rule === "AFTER_DAYS") {
    return values.offsetDays === 0
      ? `Uma vez, no dia da ${fieldName}`
      : `Uma vez, ${values.offsetDays} dia(s) depois da ${fieldName}`;
  }
  const parts = [`Todo ano na ${fieldName}`];
  if (values.minYears > 0) parts.push(`a partir de ${values.minYears} ano(s)`);
  if (values.milestones.length) parts.push(`só em ${values.milestones.join(", ")} anos`);
  return parts.join(", ");
}

/**
 * Exemplo com um funcionário de verdade: o primeiro (na ordem do calendário a partir de
 * hoje) que tem a data preenchida e entra na regra.
 */
function exampleFor(values: CelebrationTemplateInput, employees: Employee[], fields: EmployeeField[]) {
  const today = toIso(new Date());
  const candidates = employees
    .map((employee) => {
      const next = nextOccurrence(values, dateValueOf(employee, values.dateField), today);
      return next ? { employee, ...next } : null;
    })
    .filter((item) => item !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
  const first = candidates[0];
  if (!first) return null;

  const dayMonth = storageToText(first.date).slice(0, 5);
  const years = values.dateField === "birthDate" ? null : first.years;
  const placeholderValues = employeeValues(first.employee, fields, { years, date: dayMonth });
  return {
    name: first.employee.name,
    date: dayMonth,
    isoDate: first.date,
    years,
    values: placeholderValues,
    text: fillPlaceholders(values.baseText, placeholderValues),
  };
}

/** Próximo dia (ISO, a partir de hoje) em que a regra acontece para a data guardada. */
function nextOccurrence(
  values: CelebrationTemplateInput,
  stored: string | null,
  today: string,
): { date: string; years: number | null } | null {
  const match = /^(\d{4}|-)-(\d{2})-(\d{2})$/.exec(stored ?? "");
  if (!match) return null;
  const year = match[1] === "-" ? null : Number(match[1]);
  const [month, day] = [Number(match[2]), Number(match[3])];

  if (values.rule === "AFTER_DAYS") {
    if (year === null) return null;
    const date = toIso(addDays(new Date(year, month - 1, day), values.offsetDays));
    return date >= today ? { date, years: null } : null;
  }
  const milestones = values.milestones;
  for (let offset = 0; offset < 120; offset++) {
    const target = fromIso(today).getFullYear() + offset;
    const date = toIso(new Date(target, month - 1, day));
    if (date < today) continue;
    const years = year === null ? null : target - year;
    if (years !== null && years < 0) continue;
    if (values.minYears > 0 && (years === null || years < values.minYears)) continue;
    if (milestones.length && (years === null || !milestones.includes(years))) continue;
    return { date, years };
  }
  return null;
}

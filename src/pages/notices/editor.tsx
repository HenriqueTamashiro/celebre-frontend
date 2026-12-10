import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import ChannelSelect from "../../components/channel-select";
import DateInput from "../../components/date-input";
import MessageEditor from "../../components/message-editor";
import TimeSelect from "../../components/time-select";
import { describeError } from "../../hooks/useApiResource";
import type { AiSettings } from "../../services/ai-settings";
import {
  createNotice,
  deleteNotice,
  noticeAiPrompt,
  previewNoticeAi,
  saveNoticeAiText,
  updateNotice,
  type Notice,
  type NoticeInput,
  type NoticeRecurrence,
} from "../../services/celebrations";
import type { AnnouncementChannel } from "../../services/channels";
import {
  Button,
  Card,
  ErrorText,
  Field,
  FormRow,
  Muted,
  SectionTitle,
  Toggle,
} from "../../styles/ui";
import { storageToText, textToStorage, yearsLabel } from "../../utils/dates";
import { collapseSpaces, lastGrapheme } from "../../utils/format";
import {
  fillPlaceholders,
  NOTICE_PLACEHOLDERS,
} from "../../utils/placeholders";
import { companyStyle } from "../../utils/message-style";
import * as Style from "../celebrations/styled";

const BLANK: NoticeInput = {
  emoji: "📣",
  title: "",
  active: true,
  recurrence: "YEARLY",
  day: 1,
  month: 1,
  year: null,
  time: "09:00",
  channelId: null,
  // Padrão: a IA escreve. Só o texto-base é a alternativa, desligando o "Escrever com IA".
  useAi: true,
  aiInstructions: null,
  aiPrompt: null,
  aiLength: "MEDIUM",
  aiTones: [],
  baseText: "Hoje é {Título}! 🎉",
  mentions: [],
  imageFile: null,
  aiText: null,
};

interface Props {
  notice: Notice | null;
  channels: AnnouncementChannel[];
  ai: AiSettings;
  onDirtyChange: (dirty: boolean) => void;
  onSaved: (notice: Notice) => void;
  /** A mensagem da IA foi fixada (salva sozinha): atualiza a lista sem mexer no resto do formulário. */
  onAiTextSaved: (notice: Notice) => void;
  onDeleted: (id: string) => void;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Formulário de um anúncio: título, quando (todo ano ou uma vez), onde, a mensagem e o estilo da IA. */
export default function NoticeEditor({
  notice,
  channels,
  ai,
  onDirtyChange,
  onSaved,
  onAiTextSaved,
  onDeleted,
}: Props) {
  const initial: NoticeInput = notice
    ? withoutId(notice)
    : { ...BLANK, ...companyStyle(ai) };
  const [values, setValues] = useState(initial);
  const [dateText, setDateText] = useState(
    notice
      ? storageToText(
          `${notice.year ?? "-"}-${pad(notice.month)}-${pad(notice.day)}`,
        )
      : "",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [aiTextStatus, setAiTextStatus] = useState<string | null>(null);
  /** O erro da data só aparece depois de sair do campo ("20/" ainda está sendo digitado). */
  const [dateChecked, setDateChecked] = useState(false);

  function change(patch: Partial<NoticeInput>) {
    setValues((current) => ({ ...current, ...patch }));
    setSavedAt(null);
    onDirtyChange(true);
  }

  /**
   * A mensagem da IA é salva sozinha assim que fica pronta (gerada, editada ou limpa): o que
   * aparece aqui é o que será publicado, sem depender do botão Salvar.
   * Anúncio novo (sem id): vai junto quando ele for salvo.
   */
  async function commitAiText(aiText: string | null) {
    if (!notice) {
      setAiTextStatus(
        "Anúncio novo: a mensagem é guardada quando você salvar o anúncio.",
      );
      return;
    }
    setAiTextStatus("Salvando a mensagem…");
    try {
      onAiTextSaved(
        await saveNoticeAiText(
          notice.id,
          aiText?.trim() || null,
          values.mentions,
        ),
      );
      setAiTextStatus(
        aiText
          ? "✓ Mensagem fixada e salva: é ela que será publicada."
          : "✓ Mensagem removida.",
      );
    } catch (caught) {
      setAiTextStatus(
        `⚠️ Não foi possível salvar a mensagem: ${describeError(caught)}`,
      );
    }
  }

  const stored = textToStorage(dateText);
  const date = stored ? /^(\d{4}|-)-(\d{2})-(\d{2})$/.exec(stored) : null;
  const dateInvalid = dateChecked && dateText.trim() !== "" && stored === null;

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!date) {
      setError(
        "Informe a data: 20/11, ou 19/12/2026 para um aviso de um dia só.",
      );
      return;
    }
    const year = date[1] === "-" ? null : Number(date[1]);
    if (values.recurrence === "ONCE" && year === null) {
      setError(
        "Aviso de um dia só precisa da data completa, com o ano (ex.: 19/12/2026).",
      );
      return;
    }
    setPending(true);
    setError("");
    try {
      const input: NoticeInput = {
        ...values,
        title: collapseSpaces(values.title),
        day: Number(date[3]),
        month: Number(date[2]),
        year,
        aiInstructions: values.aiInstructions?.trim() || null,
        aiPrompt: values.aiPrompt?.trim() || null,
        aiText: values.aiText?.trim() || null,
      };
      const result = notice
        ? await updateNotice(notice.id, input)
        : await createNotice(input);
      onSaved(result);
      setSavedAt(
        new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (!notice || !window.confirm(`Excluir o anúncio "${notice.title}"?`))
      return;
    setPending(true);
    setError("");
    try {
      await deleteNotice(notice.id);
      onDeleted(notice.id);
    } catch (caught) {
      setError(describeError(caught));
      setPending(false);
    }
  }

  const example = exampleFor(values, date);

  return (
    <Card
      as="form"
      onSubmit={(event: FormEvent) => void save(event)}
      aria-label="Editar anúncio"
    >
      <Style.ActionsUpper>
        {notice && (
          <Button
            type="button"
            $variant="danger"
            disabled={pending}
            onClick={() => void remove()}
            aria-label="Excluir"
            title="Excluir"
          >
            🗑️
            <span>Excluir</span>
          </Button>
        )}
        <Button $variant="save" type="submit" disabled={pending}>
          💾
          <span>{pending ? "Salvando…" : "Salvar"}</span>
        </Button>
        {savedAt && <Muted>✓ Salvo às {savedAt}</Muted>}
      </Style.ActionsUpper>
      <Style.TopRow>
        <Field>
          Emoji
          <input
            value={values.emoji}
            maxLength={16}
            onChange={(event) =>
              change({ emoji: lastGrapheme(event.target.value) })
            }
          />
        </Field>
        <Field>
          Título
          <input
            value={values.title}
            maxLength={150}
            required
            placeholder="Ex.: Dia da Consciência Negra"
            onChange={(event) => change({ title: event.target.value })}
            onBlur={() =>
              values.title !== collapseSpaces(values.title) &&
              change({ title: collapseSpaces(values.title) })
            }
          />
        </Field>
        <Toggle>
          <input
            type="checkbox"
            checked={values.active}
            onChange={(event) => change({ active: event.target.checked })}
          />
          <span>
            <strong>{values.active ? "Ativo" : "Pausado"}</strong>
          </span>
        </Toggle>
      </Style.TopRow>

      <SectionTitle>Quando postar</SectionTitle>
      <FormRow $columns={3}>
        <Field>
          Repetição
          <select
            value={values.recurrence}
            onChange={(event) =>
              change({ recurrence: event.target.value as NoticeRecurrence })
            }
          >
            <option value="YEARLY">Todo ano</option>
            <option value="ONCE">Uma vez só</option>
          </select>
        </Field>
        <Field as="div">
          Data
          <DateInput
            text={dateText}
            invalid={dateInvalid}
            placeholder={
              values.recurrence === "ONCE"
                ? "dd/mm/aaaa"
                : "dd/mm (ou dd/mm/aaaa)"
            }
            onTextChange={(text) => {
              setDateText(text);
              setDateChecked(false);
              change({});
            }}
            onCommit={() => setDateChecked(true)}
            aria-label="Data"
          />
          <small>
            {values.recurrence === "YEARLY"
              ? "Com o ano (ex.: 01/08/2010), o texto pode usar {Anos}."
              : "Data completa, com o ano."}
          </small>
        </Field>
        <Field>
          Horário
          <TimeSelect
            value={values.time}
            onChange={(time) => change({ time })}
          />
        </Field>
      </FormRow>

      <SectionTitle>Onde postar</SectionTitle>
      <FormRow $columns={2}>
        <ChannelSelect
          channels={channels}
          value={values.channelId}
          onChange={(channelId) => change({ channelId })}
        />
      </FormRow>

      <MessageEditor
        values={values}
        onChange={change}
        placeholders={NOTICE_PLACEHOLDERS}
        example={example.text}
        ai={ai}
        aiRequest={{
          name: values.title.trim() || "Título do anúncio",
          baseText: values.baseText,
          aiInstructions: values.aiInstructions,
          aiPrompt: values.aiPrompt,
          aiLength: values.aiLength,
          aiTones: values.aiTones,
          mentions: values.mentions,
          values: example.values,
          years: example.years,
          date: example.isoDate,
        }}
        onPreview={previewNoticeAi}
        loadPrompt={noticeAiPrompt}
        fixedText={{
          value: values.aiText,
          // Não marca o formulário como alterado: a mensagem é salva sozinha (commitAiText).
          onChange: (aiText) =>
            setValues((current) => ({ ...current, aiText })),
          onCommit: (aiText) => void commitAiText(aiText),
          status: aiTextStatus,
        }}
      />

      {error && (
        <ErrorText role="alert" style={{ marginTop: 16 }}>
          {error}
        </ErrorText>
      )}
      <Style.Actions>
        <Button $variant="save" type="submit" disabled={pending}>
          💾
          <span>{pending ? "Salvando…" : "Salvar"}</span>
        </Button>
        {notice && (
          <Button
            type="button"
            $variant="danger"
            disabled={pending}
            onClick={() => void remove()}
            aria-label="Excluir"
            title="Excluir"
          >
            🗑️
            <span>Excluir</span>
          </Button>
        )}
        <Link to="/agenda">Ver na agenda →</Link>
        {savedAt && <Muted>✓ Salvo às {savedAt}</Muted>}
      </Style.Actions>
    </Card>
  );
}

/** Só os campos editáveis (sem id), no formato que a API recebe. */
function withoutId(notice: Notice): NoticeInput {
  return {
    emoji: notice.emoji,
    title: notice.title,
    active: notice.active,
    recurrence: notice.recurrence,
    day: notice.day,
    month: notice.month,
    year: notice.year,
    time: notice.time,
    channelId: notice.channelId,
    useAi: notice.useAi,
    aiInstructions: notice.aiInstructions,
    aiPrompt: notice.aiPrompt,
    aiLength: notice.aiLength,
    aiTones: notice.aiTones,
    baseText: notice.baseText,
    mentions: notice.mentions,
    imageFile: notice.imageFile,
    aiText:
      notice.aiText === null
        ? null
        : markersToNames(notice.aiText, notice.mentions),
  };
}

/** "{marcado1}" → "@Diego Manarelli": como a mensagem fixada aparece (o backend faz a volta). */
function markersToNames(text: string, mentions: Notice["mentions"]): string {
  return text.replace(/\{marcado(\d{1,2})\}/g, (whole, n: string) => {
    const mention = mentions[Number(n) - 1];
    return mention ? `@${mention.name}` : whole;
  });
}

/** O texto com os marcadores preenchidos para a próxima vez que o anúncio sair. */
function exampleFor(values: NoticeInput, date: RegExpExecArray | null) {
  const title = values.title.trim() || "Título do anúncio";
  const year = date && date[1] !== "-" ? Number(date[1]) : null;
  const dayMonth = date ? `${date[3]}/${date[2]}` : "";
  let years: number | null = null;
  // Próximo dia em que o anúncio sai: a IA usa para acertar a época do ano.
  let isoDate: string | null = null;
  if (date) {
    const now = new Date();
    const thisYear = new Date(
      now.getFullYear(),
      Number(date[2]) - 1,
      Number(date[3]),
    );
    const target =
      thisYear < new Date(now.getFullYear(), now.getMonth(), now.getDate())
        ? now.getFullYear() + 1
        : now.getFullYear();
    const yearly = values.recurrence === "YEARLY";
    isoDate = `${yearly || year === null ? target : year}-${date[2]}-${date[3]}`;
    if (yearly && year !== null) years = target - year > 0 ? target - year : null;
  }
  const placeholderValues = {
    Título: title,
    Anos: years === null ? "" : yearsLabel(years),
    Data: dayMonth,
  };
  return {
    text: fillPlaceholders(values.baseText, placeholderValues),
    values: placeholderValues,
    years,
    isoDate,
  };
}

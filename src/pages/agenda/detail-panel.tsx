import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import FormatToolbar from "../../components/format-toolbar";
import { formatShortcut } from "../../components/format-toolbar/format-field";
import FormattedText from "../../components/formatted-text";
import type { AiTestResult } from "../../services/ai-settings";
import {
  previewAgendaAi,
  removeAgendaMessage,
  saveAgendaMessage,
  type AgendaItem,
} from "../../services/celebrations";
import { Button, ErrorText, Field, Muted, Tag } from "../../styles/ui";
import { agendaLinkOf, timeOf } from "../../utils/celebration-format";
import { longDate, toIso, yearsLabel } from "../../utils/dates";
import * as Style from "./styled";

/** Mesmo limite do backend (MAX_CUSTOM_TEXT_LENGTH). */
const MAX_MESSAGE_LENGTH = 2000;

/**
 * Conteúdo da janela de detalhes: o que sai no Teams naquele dia, em qual canal, e o
 * prompt que a IA recebe. "Copiar mensagem" serve para publicar à mão, se preciso.
 * (O título — emoji + nome — fica na barra da janela.)
 *
 * Item escrito pela IA e ainda não publicado: o balão mostra um exemplo gerado pela IA
 * (chamada paga) e o texto-base fica recolhido, como reserva.
 *
 * "Editar esta mensagem": texto próprio deste item SÓ neste dia (ex.: o aniversário do
 * Victor em 08/12), sem mexer na celebração. Sai exatamente assim, sem a IA.
 *
 * A janela é montada com key="<item>|<dia>": trocar de item recomeça tudo do zero.
 */
export default function DetailPanel({
  item,
  onChange,
  from = "agenda",
}: {
  item: AgendaItem;
  /** Recebe o item atualizado depois de salvar ou remover a mensagem do dia. */
  onChange: (item: AgendaItem) => void;
  /** Quem abriu a janela. Na tela de celebrações, o link leva à Agenda (não à própria celebração). */
  from?: "agenda" | "celebrations";
}) {
  const [copied, setCopied] = useState<"message" | "prompt" | null>(null);
  const wantsAiExample = item.writtenBy === "ai" && !item.postedAt;
  // Só o que ainda vai sair pode ser editado (o backend confere de novo).
  const editable = !item.postedAt && item.date >= toIso(new Date());
  const [aiExample, setAiExample] = useState<AiTestResult | null>(null);
  // Começa "carregando" quando o exemplo vai ser pedido logo ao abrir a janela.
  const [loading, setLoading] = useState(wantsAiExample);
  // Cada clique em "Gerar outro" soma 1 e dispara um pedido novo.
  const [round, setRound] = useState(0);
  /** Texto sendo editado. null: fora do modo de edição. */
  const [draft, setDraft] = useState<string | null>(null);
  const draftRef = useRef<HTMLTextAreaElement>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Depende de date + key (não do objeto item): recarregar a Agenda não gera outra chamada paga.
  const { date, key } = item;
  useEffect(() => {
    if (!wantsAiExample) return;
    const controller = new AbortController();
    previewAgendaAi({ date, key }, controller.signal)
      .catch(
        (error: unknown): AiTestResult => ({
          ok: false,
          error: error instanceof Error ? error.message : "Não foi possível gerar o exemplo.",
        }),
      )
      .then((result) => {
        if (controller.signal.aborted) return;
        setAiExample(result);
        setLoading(false);
      });
    // Fechar a janela ou pedir outro antes da resposta cancela o pedido anterior.
    return () => controller.abort();
  }, [wantsAiExample, date, key, round]);

  function generateAnother() {
    setLoading(true);
    setRound((value) => value + 1);
  }

  const aiText = aiExample?.ok ? aiExample.text : null;
  // Já publicado: o texto que saiu de verdade (guardado no post). Antes disso, o que vai sair.
  const shownMessage = item.postedAt
    ? (item.postedMessage ?? "(O texto publicado não foi registrado: saiu antes desta versão do Celebre.)")
    : (item.customMessage ?? item.fixedMessage ?? aiText ?? item.message);

  /** Começa a edição pelo que está no balão (o exemplo da IA, se houver). */
  function startEditing() {
    setSaveError(null);
    setDraft(shownMessage);
  }

  async function save(change: () => Promise<AgendaItem>) {
    setSaving(true);
    setSaveError(null);
    try {
      onChange(await change());
      setDraft(null);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function copy(what: "message" | "prompt", text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      window.prompt("Copie o texto:", text);
    }
  }

  // ?id= diz qual item a tela de celebrações/anúncios deve abrir (sem ele, abre o primeiro).
  const edit =
    from === "celebrations"
      ? { to: agendaLinkOf(item), label: "Ver na agenda" }
      : item.templateId
    ? { to: `/celebracoes?id=${encodeURIComponent(item.templateId)}`, label: "Editar celebração" }
    : {
        to: item.noticeId ? `/anuncios?id=${encodeURIComponent(item.noticeId)}` : "/anuncios",
        label: "Editar anúncio",
      };

  return (
    <Style.Detail aria-live="polite">
      <Style.DetailHeader>
        <Muted>
          {longDate(item.date)} · {item.time}
        </Muted>
        <Tag>{item.kind === "celebration" ? "Celebração" : "Anúncio"}</Tag>
      </Style.DetailHeader>

      {item.personName && (
        <p>
          <strong>{item.personName}</strong>
          {item.years ? ` · ${yearsLabel(item.years)}` : ""}
        </p>
      )}

      <Style.ChannelLabel>{item.channelLabel}</Style.ChannelLabel>

      {draft !== null ? (
        <>
          <Field>
            Mensagem só deste dia
            <textarea
              ref={draftRef}
              rows={6}
              value={draft}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => formatShortcut(event, setDraft)}
              autoFocus
            />
            <FormatToolbar targetRef={draftRef} onChange={setDraft} />
            <small>
              Sai exatamente este texto, sem a IA, só em {longDate(item.date)}. A celebração e os outros dias
              não mudam.
              {item.personName && ` Escreva @${item.personName} para marcar a pessoa no Teams.`}
            </small>
          </Field>
          {saveError && <ErrorText role="alert">{saveError}</ErrorText>}
          <Style.PanelActions>
            <Button
              type="button"
              disabled={saving || draft.trim() === ""}
              onClick={() => void save(() => saveAgendaMessage(item, draft))}
            >
              {saving ? "Salvando…" : "Salvar para este dia"}
            </Button>
            <Button type="button" $variant="ghost" disabled={saving} onClick={() => setDraft(null)}>
              Cancelar
            </Button>
          </Style.PanelActions>
        </>
      ) : (
        <>
          <Style.Bubble>
            <Style.BubbleHeader>
              <Style.BotAvatar aria-hidden>🎉</Style.BotAvatar>
              <strong>Celebre</strong>
              <span>{item.postedAt ? timeOf(item.postedAt) : item.time}</span>
            </Style.BubbleHeader>
            <p aria-busy={loading}>
              {wantsAiExample && !aiExample ? "Gerando um exemplo com a IA…" : <FormattedText text={shownMessage} />}
            </p>
          </Style.Bubble>
          <Style.Note>
            {item.postedAt
              ? `✓ Publicado às ${timeOf(item.postedAt)}.`
              : item.writtenBy === "custom"
                ? "✏️ Mensagem editada só para este dia: sai exatamente este texto, sem a IA."
                : item.writtenBy === "fixed"
                  ? "✨ Mensagem da IA fixada no anúncio: sai exatamente este texto. Para trocar, gere outra no anúncio (ou edite só este dia)."
                  : !wantsAiExample
                  ? "Sai exatamente este texto."
                  : aiText
                    ? "✨ Exemplo com IA: na hora de publicar, a IA escreve outra mensagem no mesmo estilo. Para fixar este texto, use \"Editar esta mensagem\" e salve."
                    : aiExample && !aiExample.ok
                      ? `⚠️ Não foi possível gerar o exemplo: ${aiExample.error} Acima, o texto-base, usado se a IA falhar.`
                      : "✨ A IA escreve uma mensagem nova na hora de publicar."}
          </Style.Note>
          {saveError && <ErrorText role="alert">{saveError}</ErrorText>}

          {wantsAiExample && aiExample && (
            <details>
              <Style.PromptTitle as="summary">Texto-base (usado se a IA falhar)</Style.PromptTitle>
              <Style.Prompt>
                <FormattedText text={item.message} />
              </Style.Prompt>
            </details>
          )}

          <Style.PanelActions>
            {editable && (
              <Button type="button" disabled={saving || (wantsAiExample && loading)} onClick={startEditing}>
                ✏️ Editar esta mensagem
              </Button>
            )}
            {editable && item.writtenBy === "custom" && (
              <Button
                type="button"
                $variant="ghost"
                disabled={saving}
                onClick={() => void save(() => removeAgendaMessage(item))}
              >
                {saving ? "Voltando…" : "Voltar ao automático"}
              </Button>
            )}
            {wantsAiExample && (
              <Button type="button" $variant="ghost" disabled={loading} onClick={generateAnother}>
                {loading ? "Gerando…" : "↻ Gerar outro"}
              </Button>
            )}
            <Button type="button" $variant="ghost" onClick={() => void copy("message", shownMessage)}>
              {copied === "message" ? "Copiado!" : "Copiar mensagem"}
            </Button>
            {item.aiPrompt && item.writtenBy !== "custom" && item.writtenBy !== "fixed" && (
              <Button type="button" $variant="ghost" onClick={() => void copy("prompt", item.aiPrompt!)}>
                {copied === "prompt" ? "Copiado!" : "Copiar prompt da IA"}
              </Button>
            )}
          </Style.PanelActions>
        </>
      )}

      {item.aiPrompt && item.writtenBy !== "custom" && item.writtenBy !== "fixed" && (
        <details>
          <Style.PromptTitle as="summary">Prompt enviado à IA</Style.PromptTitle>
          <Style.Prompt>{item.aiPrompt}</Style.Prompt>
          <Muted style={{ fontSize: "0.8rem", marginTop: 6 }}>
            O nome nunca vai para a IA: {"{pessoa}"} vira a @menção na hora de publicar.
          </Muted>
        </details>
      )}

      <Style.PanelLinks>
        <Link to={edit.to}>{edit.label} →</Link>
        {item.employeeId && <Link to="/funcionarios">Ver funcionários →</Link>}
      </Style.PanelLinks>
    </Style.Detail>
  );
}

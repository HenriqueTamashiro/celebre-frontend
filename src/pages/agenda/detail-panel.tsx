import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { AiTestResult } from "../../services/ai-settings";
import { previewAgendaAi, type AgendaItem } from "../../services/celebrations";
import { Button, Muted, Tag } from "../../styles/ui";
import { timeOf } from "../../utils/celebration-format";
import { longDate, yearsLabel } from "../../utils/dates";
import * as Style from "./styled";

/**
 * Conteúdo da janela de detalhes: o que sai no Teams naquele dia, em qual canal, e o
 * prompt que a IA recebe. "Copiar mensagem" serve para publicar à mão, se preciso.
 * (O título — emoji + nome — fica na barra da janela.)
 *
 * Item escrito pela IA e ainda não publicado: o balão mostra um exemplo gerado pela IA
 * (chamada paga) e o texto-base fica recolhido, como reserva. A janela é montada com
 * key={item.key}, então trocar de item recomeça o exemplo do zero.
 */
export default function DetailPanel({ item }: { item: AgendaItem }) {
  const [copied, setCopied] = useState<"message" | "prompt" | null>(null);
  const wantsAiExample = item.writtenBy === "ai" && !item.postedAt;
  const [aiExample, setAiExample] = useState<AiTestResult | null>(null);
  // Começa "carregando" quando o exemplo vai ser pedido logo ao abrir a janela.
  const [loading, setLoading] = useState(wantsAiExample);
  // Cada clique em "Gerar outro" soma 1 e dispara um pedido novo.
  const [round, setRound] = useState(0);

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
  const shownMessage = aiText ?? item.message;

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
  const edit = item.templateId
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
      <Style.Bubble>
        <Style.BubbleHeader>
          <Style.BotAvatar aria-hidden>🎉</Style.BotAvatar>
          <strong>Celebre</strong>
          <span>{item.postedAt ? timeOf(item.postedAt) : item.time}</span>
        </Style.BubbleHeader>
        <p aria-busy={loading}>
          {wantsAiExample && !aiExample ? "Gerando um exemplo com a IA…" : shownMessage}
        </p>
      </Style.Bubble>
      <Style.Note>
        {item.postedAt
          ? `✓ Publicado às ${timeOf(item.postedAt)}.`
          : !wantsAiExample
            ? "Sai exatamente este texto."
            : aiText
              ? "✨ Exemplo com IA: na hora de publicar, a IA escreve outra mensagem no mesmo estilo."
              : aiExample && !aiExample.ok
                ? `⚠️ Não foi possível gerar o exemplo: ${aiExample.error} Acima, o texto-base, usado se a IA falhar.`
                : "✨ A IA escreve uma mensagem nova na hora de publicar."}
      </Style.Note>

      {wantsAiExample && aiExample && (
        <details>
          <Style.PromptTitle as="summary">Texto-base (usado se a IA falhar)</Style.PromptTitle>
          <Style.Prompt>{item.message}</Style.Prompt>
        </details>
      )}

      <Style.PanelActions>
        {wantsAiExample && (
          <Button
            type="button"
            $variant="ghost"
            disabled={loading}
            onClick={generateAnother}
          >
            {loading ? "Gerando…" : "↻ Gerar outro"}
          </Button>
        )}
        <Button type="button" onClick={() => void copy("message", shownMessage)}>
          {copied === "message" ? "Copiado!" : "Copiar mensagem"}
        </Button>
        {item.aiPrompt && (
          <Button type="button" $variant="ghost" onClick={() => void copy("prompt", item.aiPrompt!)}>
            {copied === "prompt" ? "Copiado!" : "Copiar prompt da IA"}
          </Button>
        )}
      </Style.PanelActions>

      {item.aiPrompt && (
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

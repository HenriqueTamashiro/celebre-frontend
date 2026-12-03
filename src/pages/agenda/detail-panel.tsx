import { useState } from "react";
import { Link } from "react-router-dom";
import type { AgendaItem } from "../../services/celebrations";
import { Button, Muted, Tag } from "../../styles/ui";
import { timeOf } from "../../utils/celebration-format";
import { longDate, yearsLabel } from "../../utils/dates";
import * as Style from "./styled";

/**
 * Conteúdo da janela de detalhes: o que sai no Teams naquele dia, em qual canal, e o
 * prompt que a IA recebe. "Copiar mensagem" serve para publicar à mão, se preciso.
 * (O título — emoji + nome — fica na barra da janela.)
 */
export default function DetailPanel({ item }: { item: AgendaItem }) {
  const [copied, setCopied] = useState<"message" | "prompt" | null>(null);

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
        <p>{item.message}</p>
      </Style.Bubble>
      <Style.Note>
        {item.postedAt
          ? `✓ Publicado às ${timeOf(item.postedAt)}.`
          : item.writtenBy === "ai"
            ? "✨ A IA escreve uma mensagem nova na hora de publicar. Acima, o texto-base, usado se a IA falhar."
            : "Sai exatamente este texto."}
      </Style.Note>

      <Style.PanelActions>
        <Button type="button" onClick={() => void copy("message", item.message)}>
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

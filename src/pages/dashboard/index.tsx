import { Link } from "react-router-dom";
import { useLayout } from "../../components/app-layout/context";
import LoadState from "../../components/load-state";
import { useApiResource } from "../../hooks/useApiResource";
import { listUpcoming, type AgendaItem } from "../../services/celebrations";
import { Button, Card, CardHeader, Muted, Tag } from "../../styles/ui";
import { greeting, publishLabel, relativeDays, timeOf } from "../../utils/celebration-format";
import { shortDate, yearsLabel } from "../../utils/dates";
import * as Style from "./styled";

const DAYS_AHEAD = 30;
const LIST_LIMIT = 8;

/** Função de módulo = referência estável, exigida pelo useApiResource. */
const loadUpcoming = (signal: AbortSignal) => listUpcoming(DAYS_AHEAD, signal);

export default function Dashboard() {
  const { profile } = useLayout();
  const { state, reload } = useApiResource(loadUpcoming);
  const firstName = profile?.name.split(" ")[0];

  return (
    <>
      <Style.Greeting>
        <div>
          <h1>
            {greeting()}
            {firstName ? `, ${firstName}` : ""}
          </h1>
          <Muted>Acompanhe o que será publicado no Teams nos próximos dias.</Muted>
        </div>
        <Button as={Link} to="/agenda">
          Abrir agenda
        </Button>
      </Style.Greeting>

      <LoadState state={state} onRetry={reload}>
        {(upcoming) => (
          <Style.Columns>
            <Style.Column>
              <Today items={upcoming.filter((item) => item.daysUntil === 0)} />
              <Next items={upcoming.filter((item) => item.daysUntil > 0)} />
            </Style.Column>
            <Style.Column>
              {/* O "próximo anúncio" é o primeiro item que AINDA NÃO saiu no Teams. */}
              <NextPost item={upcoming.find((item) => !item.postedAt)} />
            </Style.Column>
          </Style.Columns>
        )}
      </LoadState>
    </>
  );
}

function Today({ items }: { items: AgendaItem[] }) {
  return (
    <Card aria-labelledby="today-title">
      <CardHeader>
        <div>
          <h2 id="today-title">Hoje</h2>
          <p>Cada celebração sai no horário dela.</p>
        </div>
      </CardHeader>
      <Style.TodayBox>
        <span aria-hidden>🎉</span>
        <div>
          {items.length === 0 ? (
            <>
              <strong>Nada programado para hoje</strong>
              <small>Veja na agenda o que vem por aí.</small>
            </>
          ) : (
            items.map((item) => (
              <small key={item.key}>
                <strong>
                  {item.emoji} {item.personName ?? item.title}
                </strong>{" "}
                · {item.kind === "celebration" ? item.title : "Anúncio"} ·{" "}
                {item.postedAt ? `✓ publicado às ${timeOf(item.postedAt)}` : `às ${item.time}`}
              </small>
            ))
          )}
        </div>
      </Style.TodayBox>
    </Card>
  );
}

function Next({ items }: { items: AgendaItem[] }) {
  return (
    <Card aria-labelledby="next-title">
      <CardHeader>
        <h2 id="next-title">Próximos {DAYS_AHEAD} dias</h2>
        <Link to="/agenda">Ver agenda →</Link>
      </CardHeader>
      {items.length === 0 ? (
        <Muted>Nada nos próximos {DAYS_AHEAD} dias.</Muted>
      ) : (
        <Style.List>
          {items.slice(0, LIST_LIMIT).map((item) => (
            <Style.Item key={`${item.key}|${item.date}`}>
              <Style.Emoji aria-hidden>{item.emoji}</Style.Emoji>
              <div>
                <strong>{item.personName ?? item.title}</strong>
                <span>
                  {item.kind === "celebration" ? item.title : "Anúncio"}
                  {item.years ? ` · ${yearsLabel(item.years)}` : ""}
                </span>
              </div>
              <Style.When>
                <strong>{shortDate(item.date)}</strong>
                <span>{item.time}</span>
              </Style.When>
              <Tag title={relativeDays(item.daysUntil)}>{relativeDays(item.daysUntil)}</Tag>
            </Style.Item>
          ))}
        </Style.List>
      )}
      {items.length > LIST_LIMIT && <Muted style={{ marginTop: 8 }}>… e mais {items.length - LIST_LIMIT} na agenda.</Muted>}
    </Card>
  );
}

/** Card roxo: a próxima publicação que ainda não saiu, como vai aparecer no Teams. */
function NextPost({ item }: { item?: AgendaItem }) {
  return (
    <Style.PreviewCard aria-labelledby="preview-title">
      <Style.PreviewLabel id="preview-title">Próxima publicação no Teams</Style.PreviewLabel>
      {item ? (
        <>
          <strong>
            {item.emoji} {item.title}
            {item.personName ? ` · ${item.personName}` : ""}
          </strong>
          <p>“{item.customMessage ?? item.fixedMessage ?? item.message}”</p>
          <small>
            {item.writtenBy === "custom"
              ? "✏️ Mensagem editada só para este dia: sai exatamente este texto."
              : item.writtenBy === "fixed"
              ? "✨ Mensagem da IA fixada no anúncio: sai exatamente este texto."
              : item.writtenBy === "ai"
              ? "✨ A IA escreve a mensagem na hora. Acima, o texto-base, usado se a IA falhar."
              : "Sai exatamente este texto."}
          </small>
          <Style.PreviewFooter>
            <span>
              {shortDate(item.date)} · {publishLabel(item)} · {item.channelLabel}
            </span>
            <Link to="/agenda">Ver na agenda →</Link>
          </Style.PreviewFooter>
        </>
      ) : (
        <p>
          Nada programado. Carregue os funcionários e confira as celebrações para ver aqui como o anúncio vai
          aparecer.
        </p>
      )}
    </Style.PreviewCard>
  );
}

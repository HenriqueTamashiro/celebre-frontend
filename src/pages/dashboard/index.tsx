import { Link } from "react-router-dom";
import { useLayout } from "../../components/app-layout/context";
import CelebrationItem from "../../components/celebration-item";
import LoadState from "../../components/load-state";
import { useApiResource } from "../../hooks/useApiResource";
import { getAiSettings } from "../../services/ai-settings";
import { listUpcoming, type UpcomingCelebration } from "../../services/celebrations";
import { Button, Card, CardHeader, Muted, Tag } from "../../styles/ui";
import {
  announcementPreview,
  displayName,
  greeting,
  publishLabel,
  relativeDays,
  shortDate,
  timeOf,
  TYPE_INFO,
} from "../../utils/celebration-format";
import QuickCreate from "./quick-create";
import * as Style from "./styled";

const DAYS_AHEAD = 30;
const LIST_LIMIT = 6;

/** Função de módulo = referência estável, exigida pelo useApiResource. */
const loadUpcoming = (signal: AbortSignal) => listUpcoming(DAYS_AHEAD, signal);

/** "2026-10-15" → 2026 (o ano em que a data acontece, para contar "6 anos de casa"). */
const yearOf = (isoDate: string) => Number(isoDate.slice(0, 4));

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
          <Muted>Acompanhe as próximas celebrações e o que será publicado no Teams.</Muted>
        </div>
        <Button as={Link} to="/datas/nova">
          + Nova celebração
        </Button>
      </Style.Greeting>

      <Style.Columns>
        <Style.Column>
          <LoadState state={state} onRetry={reload}>
            {(upcoming) => <UpcomingCards upcoming={upcoming} />}
          </LoadState>
        </Style.Column>

        <Style.Column>
          <QuickCreate onCreated={reload} />
          <LoadState state={state} onRetry={reload}>
            {/* O "próximo anúncio" é a primeira data que AINDA NÃO saiu no Teams. */}
            {(upcoming) => <AnnouncementPreview next={upcoming.find((item) => !item.announcedAt)} />}
          </LoadState>
        </Style.Column>
      </Style.Columns>
    </>
  );
}

function UpcomingCards({ upcoming }: { upcoming: UpcomingCelebration[] }) {
  // `filter` separa as datas de hoje (daysUntil = 0) das próximas.
  const today = upcoming.filter((item) => item.daysUntil === 0);
  const next = upcoming.filter((item) => item.daysUntil > 0);

  return (
    <>
      <Card aria-labelledby="today-title">
        <CardHeader>
          <div>
            <h2 id="today-title">Celebrando hoje</h2>
            <p>Os parabéns saem a partir das 9h; datas cadastradas depois saem na rodada seguinte, até as 18h.</p>
          </div>
        </CardHeader>
        <Style.TodayBox>
          <span aria-hidden>🎉</span>
          <div>
            {today.length === 0 ? (
              <strong>Nenhuma celebração hoje</strong>
            ) : (
              <strong>{today.map((item) => displayName(item.celebration)).join(", ")}</strong>
            )}
            <small>
              {today.length === 0
                ? "Aproveite para cadastrar as próximas datas do time."
                : today
                    .map(
                      (item) =>
                        `${TYPE_INFO[item.celebration.type].label} · ${
                          item.announcedAt ? `✓ publicado às ${timeOf(item.announcedAt)}` : "aguardando"
                        }`,
                    )
                    .join("  |  ")}
            </small>
          </div>
        </Style.TodayBox>
      </Card>

      <Card aria-labelledby="next-title">
        <CardHeader>
          <h2 id="next-title">Próximas celebrações</h2>
          <Link to="/datas">Ver todas →</Link>
        </CardHeader>
        {next.length === 0 ? (
          <Muted>Nada nos próximos {DAYS_AHEAD} dias.</Muted>
        ) : (
          <Style.List>
            {next.slice(0, LIST_LIMIT).map((item) => (
              <CelebrationItem
                key={item.celebration.id}
                celebration={item.celebration}
                onYear={yearOf(item.date)}
                aside={<Tag title={relativeDays(item.daysUntil)}>Teams</Tag>}
              />
            ))}
          </Style.List>
        )}
      </Card>
    </>
  );
}

/**
 * Card roxo: o próximo anúncio que ainda não saiu.
 *
 * Com a IA ligada, a frase só existe na hora do anúncio (e muda a cada vez). Por isso,
 * aqui mostramos o texto padrão e avisamos que ele é o "plano B".
 */
function AnnouncementPreview({ next }: { next?: UpcomingCelebration }) {
  const { state: ai } = useApiResource(getAiSettings);
  const aiOn = ai.status === "success" && ai.data.enabled && ai.data.key.source !== "none";

  return (
    <Style.PreviewCard aria-labelledby="preview-title">
      <Style.PreviewLabel id="preview-title">Próximo anúncio no Teams</Style.PreviewLabel>
      {next ? (
        <>
          <strong>{displayName(next.celebration)}</strong>
          <p>“{announcementPreview(next.celebration, yearOf(next.date))}”</p>
          {next.celebration.message && <small>💬 {next.celebration.message}</small>}
          <small>
            {next.celebration.headline
              ? "✏️ Frase personalizada: sai exatamente assim, sem IA."
              : aiOn
                ? "✨ A IA escreve a frase na hora do anúncio. Acima, o texto padrão, usado se a IA falhar."
                : "Texto padrão do card (a IA está desligada ou sem chave)."}
          </small>
          <Style.PreviewFooter>
            <span>
              {shortDate(next.celebration)} · {publishLabel(next)}
            </span>
            <Link to={`/datas/${next.celebration.id}`}>Editar data e mensagem →</Link>
          </Style.PreviewFooter>
        </>
      ) : (
        <p>Cadastre uma data para ver aqui como o anúncio vai aparecer.</p>
      )}
    </Style.PreviewCard>
  );
}

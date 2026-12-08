import { useCallback, useState, type ReactNode } from "react";
import FloatingWindow from "../../components/floating-window";
import type { ResourceState } from "../../hooks/useApiResource";
import type { AgendaItem, CelebrationTemplate } from "../../services/celebrations";
import { Button, Muted } from "../../styles/ui";
import { agendaLinkOf, relativeDays } from "../../utils/celebration-format";
import { fromIso, shortDate, WEEKDAYS_SHORT, yearsLabel } from "../../utils/dates";
import DetailPanel from "../agenda/detail-panel";
import * as Style from "./pending-styled";

/** Quantos dias à frente a lista mostra (o máximo que o GET /agenda/upcoming aceita). */
export const PENDING_DAYS = 120;

/** Mesmo funcionário pode ter duas ocorrências: a chave junta ocorrência e dia (como na Agenda). */
function keyOf(item: AgendaItem): string {
  return `${item.key}|${item.date}`;
}

interface Props {
  /** A celebração aberta no formulário. null: celebração nova, ainda não salva. */
  template: CelebrationTemplate | null;
  /** GET /agenda/upcoming de todas as celebrações; aqui só entram as desta. */
  upcoming: ResourceState<AgendaItem[]>;
  onRetry: () => void;
  /**
   * Monta a coluna do formulário e recebe o botão "Publicações pendentes" para pôr no topo.
   * Assim, o botão fica acima do formulário e o painel vira a 3ª coluna do grid da página.
   */
  children: (openButton: ReactNode) => ReactNode;
}

/**
 * Publicações pendentes da celebração aberta: o que ainda vai sair nos próximos 120 dias.
 *
 * - Tela larga: coluna à direita do formulário; clicar num item abre a janela de detalhes.
 * - Tela estreita/celular: um botão abre a lista numa janela (no celular, um painel embaixo),
 *   para não encher a página; clicar num item troca a lista pelos detalhes ("‹ Voltar").
 *
 * Os detalhes são os mesmos da Agenda (DetailPanel): ver a mensagem e editá-la só naquele dia.
 * Monte com key={template.id}: trocar de celebração fecha a janela.
 */
export default function PendingPublications({ template, upcoming, onRetry, children }: Props) {
  // Itens editados na janela (mensagem do dia), sem recarregar a lista inteira.
  const [changed, setChanged] = useState<Record<string, AgendaItem>>({});
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const replaceItem = useCallback(
    (item: AgendaItem) => setChanged((current) => ({ ...current, [keyOf(item)]: item })),
    [],
  );
  const closeWindow = useCallback(() => {
    setOpenKey(null);
    setListOpen(false);
  }, []);

  const items =
    upcoming.status === "success" && template
      ? upcoming.data
          .filter((item) => item.templateId === template.id && !item.postedAt)
          .map((item) => changed[keyOf(item)] ?? item)
      : [];
  const opened = items.find((item) => keyOf(item) === openKey) ?? null;

  const summary =
    upcoming.status === "success" && template?.active
      ? `${items.length} nos próximos ${PENDING_DAYS} dias`
      : "";

  const list = (
    <PendingList
      template={template}
      upcoming={upcoming}
      items={items}
      onRetry={onRetry}
      onOpen={(item) => setOpenKey(keyOf(item))}
    />
  );

  const openButton = (
    <Style.OpenBar>
      <Button type="button" $variant="ghost" onClick={() => setListOpen(true)}>
        📅 Publicações pendentes{upcoming.status === "success" && template?.active ? ` (${items.length})` : ""}
      </Button>
    </Style.OpenBar>
  );

  return (
    <>
      {children(openButton)}

      <Style.SidePanel aria-label="Publicações pendentes">
        <Style.PanelHeader>
          <h2>Publicações pendentes</h2>
          {summary && <Muted>{summary}</Muted>}
        </Style.PanelHeader>
        {list}
      </Style.SidePanel>

      {(listOpen || opened) && (
        <FloatingWindow
          storageKey="celebre.celebrations.window"
          onClose={closeWindow}
          title={
            opened ? (
              <>
                <span aria-hidden>{opened.emoji}</span> {opened.label}
              </>
            ) : (
              `Publicações pendentes${summary ? ` · ${summary}` : ""}`
            )
          }
        >
          {opened ? (
            <>
              {listOpen && (
                <Style.Back type="button" onClick={() => setOpenKey(null)}>
                  ‹ Voltar à lista
                </Style.Back>
              )}
              <DetailPanel key={keyOf(opened)} item={opened} onChange={replaceItem} from="celebrations" />
            </>
          ) : (
            list
          )}
        </FloatingWindow>
      )}
    </>
  );
}

function PendingList({
  template,
  upcoming,
  items,
  onRetry,
  onOpen,
}: {
  template: CelebrationTemplate | null;
  upcoming: ResourceState<AgendaItem[]>;
  items: AgendaItem[];
  onRetry: () => void;
  onOpen: (item: AgendaItem) => void;
}) {
  if (!template) return <Style.Empty>Salve a celebração para ver quando ela vai sair.</Style.Empty>;
  if (!template.active) return <Style.Empty>Celebração pausada: nada será publicado.</Style.Empty>;
  if (upcoming.status === "loading") return <Style.Empty>Carregando…</Style.Empty>;
  if (upcoming.status === "error") {
    return (
      <>
        <Style.Empty>{upcoming.message}</Style.Empty>
        <Button type="button" $variant="ghost" onClick={onRetry}>
          Tentar de novo
        </Button>
      </>
    );
  }
  if (items.length === 0) {
    return (
      <Style.Empty>
        Nada nos próximos {PENDING_DAYS} dias. Confira se os funcionários têm o campo de data preenchido.
      </Style.Empty>
    );
  }

  return (
    <Style.Items>
      {items.map((item) => (
        <Style.Item key={keyOf(item)}>
          <Style.ItemButton
            type="button"
            $today={item.daysUntil <= 0}
            title="Ver e editar a mensagem deste dia"
            onClick={() => onOpen(item)}
          >
            <Style.When>
              {WEEKDAYS_SHORT[fromIso(item.date).getDay()]}
              <strong>{shortDate(item.date)}</strong>
            </Style.When>
            <Style.Who>
              <strong>
                {item.personName ?? item.label}
                {item.writtenBy === "custom" && <span aria-label="mensagem editada"> ✏️</span>}
              </strong>
              <small>
                {relativeDays(item.daysUntil)} · {item.time}
                {item.years ? ` · ${yearsLabel(item.years)}` : ""}
              </small>
            </Style.Who>
          </Style.ItemButton>
          <Style.AgendaLink to={agendaLinkOf(item)} title="Ver na agenda" aria-label="Ver na agenda">
            📅
          </Style.AgendaLink>
        </Style.Item>
      ))}
    </Style.Items>
  );
}

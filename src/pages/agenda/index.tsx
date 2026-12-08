import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { useSearchParams } from "react-router-dom";
import FloatingWindow from "../../components/floating-window";
import LoadState from "../../components/load-state";
import { useApiResource } from "../../hooks/useApiResource";
import { getAgenda, type AgendaItem } from "../../services/celebrations";
import { Button, Muted } from "../../styles/ui";
import { addDays, fromIso, MONTHS_SHORT, startOfWeek, toIso, WEEKDAYS_SHORT } from "../../utils/dates";
import DetailPanel from "./detail-panel";
import * as Style from "./styled";

/** 5 semanas na tela, como no mockup ("8 nov – 12 dez"). */
const WEEKS = 5;
const DAYS = WEEKS * 7;

/**
 * Tamanhos do calendário (botões − e +): altura do dia, tamanho do texto e quantos itens
 * aparecem por dia antes do "+N".
 */
const ZOOMS = [
  { label: "Compacto", dayHeight: 84, fontSize: 0.72, chips: 2 },
  { label: "Normal", dayHeight: 120, fontSize: 0.8, chips: 3 },
  { label: "Grande", dayHeight: 168, fontSize: 0.9, chips: 5 },
  { label: "Enorme", dayHeight: 230, fontSize: 1, chips: 8 },
] as const;
const DEFAULT_ZOOM = 1;
const ZOOM_KEY = "celebre.agenda.zoom";

/** O tamanho escolhido fica no navegador; sem localStorage, começa no Normal. */
function loadZoom(): number {
  try {
    const saved = localStorage.getItem(ZOOM_KEY);
    if (saved === null) return DEFAULT_ZOOM; // Number(null) seria 0 (Compacto)
    const value = Number(saved);
    return Number.isInteger(value) && value >= 0 && value < ZOOMS.length ? value : DEFAULT_ZOOM;
  } catch {
    return DEFAULT_ZOOM;
  }
}

function saveZoom(value: number): void {
  try {
    localStorage.setItem(ZOOM_KEY, String(value));
  } catch {
    // sem localStorage: só não lembra o tamanho
  }
}

/**
 * Agenda: tudo o que será (ou já foi) publicado, dia a dia. Cada item é uma celebração de
 * um funcionário ou um anúncio; clicar abre uma janela com a mensagem, o canal e o prompt.
 */
export default function Agenda() {
  // "/agenda?dia=2026-12-11&item=<key>" (ex.: "Ver na agenda" em Celebrações): abre a semana
  // daquele dia, com a janela do item aberta. Só vale na chegada: navegar esquece o item.
  const [searchParams, setSearchParams] = useSearchParams();
  const [focus, setFocus] = useState(() => focusFrom(searchParams));
  const [start, setStart] = useState(() => startOfWeek(focus ? fromIso(focus.date) : new Date()));
  const [zoom, setZoom] = useState(loadZoom);
  const from = toIso(start);
  const to = toIso(addDays(start, DAYS - 1));
  const load = useCallback((signal: AbortSignal) => getAgenda(from, to, signal), [from, to]);
  const { state, reload } = useApiResource(load);

  // Tira ?dia= e ?item= da URL: recarregar a página volta à semana atual.
  useEffect(() => {
    if (searchParams.has("dia") || searchParams.has("item")) setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  function goTo(next: Date) {
    setFocus(null);
    setStart(next);
  }

  function changeZoom(next: number) {
    const value = Math.min(ZOOMS.length - 1, Math.max(0, next));
    setZoom(value);
    saveZoom(value);
  }

  return (
    <>
      <Style.Header>
        <div>
          <h1>Agenda de celebrações</h1>
          <Muted>
            {state.status === "success" ? `${state.data.length} post(s) · ` : ""}
            {rangeLabel(from)} – {rangeLabel(to)}
          </Muted>
        </div>
        <Style.Toolbar>
          <Style.ZoomControl role="group" aria-label="Tamanho do calendário">
            <button type="button" onClick={() => changeZoom(zoom - 1)} disabled={zoom === 0} aria-label="Diminuir">
              −
            </button>
            <span aria-live="polite">{ZOOMS[zoom].label}</span>
            <button
              type="button"
              onClick={() => changeZoom(zoom + 1)}
              disabled={zoom === ZOOMS.length - 1}
              aria-label="Aumentar"
            >
              +
            </button>
          </Style.ZoomControl>
          <Style.Navigation>
            <Button type="button" $variant="ghost" aria-label="Semanas anteriores" onClick={() => goTo(addDays(start, -DAYS))}>
              ‹
            </Button>
            <Button type="button" $variant="ghost" onClick={() => goTo(startOfWeek(new Date()))}>
              Hoje
            </Button>
            <Button type="button" $variant="ghost" aria-label="Próximas semanas" onClick={() => goTo(addDays(start, DAYS))}>
              ›
            </Button>
          </Style.Navigation>
        </Style.Toolbar>
      </Style.Header>

      <LoadState state={state} onRetry={reload}>
        {/* A chave muda com o período E com os dados: ao navegar, a seleção recomeça com os itens novos. */}
        {(items) => (
          <Calendar
            key={`${from}|${items[0]?.date ?? ""}|${items.length}`}
            start={start}
            items={items}
            zoom={ZOOMS[zoom]}
            initialSelectedKey={focus?.key ? `${focus.key}|${focus.date}` : null}
          />
        )}
      </LoadState>
    </>
  );
}

function Calendar({
  start,
  items: loaded,
  zoom,
  initialSelectedKey,
}: {
  start: Date;
  items: AgendaItem[];
  zoom: (typeof ZOOMS)[number];
  /** Item que já abre selecionado (veio de um link com ?dia=&item=). */
  initialSelectedKey: string | null;
}) {
  const today = toIso(new Date());
  const [selectedKey, setSelectedKey] = useState<string | null>(initialSelectedKey);
  const [expanded, setExpanded] = useState<string | null>(null);
  // Itens que mudaram depois de carregar (ex.: mensagem editada no painel), sem recarregar tudo.
  const [changed, setChanged] = useState<Record<string, AgendaItem>>({});
  const close = useCallback(() => setSelectedKey(null), []);
  const replaceItem = useCallback(
    (item: AgendaItem) => setChanged((current) => ({ ...current, [keyOf(item)]: item })),
    [],
  );

  const items = loaded.map((item) => changed[keyOf(item)] ?? item);
  const byDay = new Map<string, AgendaItem[]>();
  for (const item of items) byDay.set(item.date, [...(byDay.get(item.date) ?? []), item]);
  const days = Array.from({ length: DAYS }, (_, index) => toIso(addDays(start, index)));
  const selected = items.find((item) => keyOf(item) === selectedKey) ?? null;

  const chip = (item: AgendaItem) => (
    <Style.Chip
      key={keyOf(item)}
      type="button"
      $kind={item.kind}
      $selected={keyOf(item) === selectedKey}
      $posted={Boolean(item.postedAt)}
      title={`${item.title} · ${item.time}${item.postedAt ? " · publicado" : ""}`}
      onClick={() => setSelectedKey(keyOf(item))}
    >
      <span aria-hidden>{item.emoji}</span>
      <span>{item.label}</span>
      {zoom.fontSize >= 0.9 && <Style.ChipTime>{item.time}</Style.ChipTime>}
      {item.writtenBy === "custom" && !item.postedAt && <span aria-label="mensagem editada">✏️</span>}
      {item.postedAt && <span aria-label="publicado">✓</span>}
    </Style.Chip>
  );

  return (
    <>
      {/* Calendário (telas largas). As variáveis CSS levam o tamanho escolhido para dentro. */}
      <Style.Grid
        role="grid"
        aria-label="Calendário"
        style={{ "--day-height": `${zoom.dayHeight}px`, "--chip-font": `${zoom.fontSize}rem` } as CSSProperties}
      >
        {WEEKDAYS_SHORT.map((weekday) => (
          <Style.Weekday key={weekday} role="columnheader">
            {weekday}
          </Style.Weekday>
        ))}
        {days.map((day) => {
          const date = fromIso(day);
          const dayItems = byDay.get(day) ?? [];
          const open = expanded === day;
          const visible = open ? dayItems : dayItems.slice(0, zoom.chips);
          return (
            <Style.Day key={day} role="gridcell" $past={day < today}>
              <Style.DayNumber $today={day === today}>
                {date.getDate()}
                {date.getDate() === 1 && <small> {MONTHS_SHORT[date.getMonth()]}</small>}
              </Style.DayNumber>
              {visible.map(chip)}
              {dayItems.length > zoom.chips && (
                <Style.More type="button" onClick={() => setExpanded(open ? null : day)}>
                  {open ? "mostrar menos" : `+${dayItems.length - zoom.chips}`}
                </Style.More>
              )}
            </Style.Day>
          );
        })}
      </Style.Grid>

      {/* Lista por dia (celular) */}
      <Style.DayList aria-label="Agenda">
        {items.length === 0 && <Muted>Nada programado neste período.</Muted>}
        {days
          .filter((day) => byDay.has(day))
          .map((day) => (
            <li key={day}>
              <Style.DayListDate $today={day === today}>
                {WEEKDAYS_SHORT[fromIso(day).getDay()]} · {rangeLabel(day)}
              </Style.DayListDate>
              <div>{byDay.get(day)!.map(chip)}</div>
            </li>
          ))}
      </Style.DayList>

      {items.length > 0 && !selected && (
        <Style.Hint>Clique numa celebração para ver a mensagem, o canal e o prompt da IA.</Style.Hint>
      )}

      {selected && (
        <FloatingWindow
          storageKey="celebre.agenda.window"
          onClose={close}
          title={
            <>
              <span aria-hidden>{selected.emoji}</span> {selected.title}
            </>
          }
        >
          <DetailPanel key={keyOf(selected)} item={selected} onChange={replaceItem} />
        </FloatingWindow>
      )}
    </>
  );
}

/** ?dia=2026-12-11&item=<key> → { date, key }. Data em outro formato: ignora o link. */
function focusFrom(params: URLSearchParams): { date: string; key: string | null } | null {
  const date = params.get("dia");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(fromIso(date).getTime())) return null;
  return { date, key: params.get("item") };
}

/** Mesmo funcionário pode ter duas celebrações no dia: a chave junta ocorrência e dia. */
function keyOf(item: AgendaItem): string {
  return `${item.key}|${item.date}`;
}

/** "2026-11-08" → "8 nov" */
function rangeLabel(iso: string): string {
  const date = fromIso(iso);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

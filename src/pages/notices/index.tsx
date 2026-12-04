import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import LoadState from "../../components/load-state";
import { useApiResource } from "../../hooks/useApiResource";
import { getAiSettings, type AiSettings } from "../../services/ai-settings";
import { listNotices, type Notice } from "../../services/celebrations";
import {
  listChannels,
  type AnnouncementChannel,
} from "../../services/channels";
import { Button, StatusBadge } from "../../styles/ui";
import { toIso } from "../../utils/dates";
import * as Style from "../celebrations/styled";
import NoticeEditor from "./editor";

interface PageData {
  notices: Notice[];
  channels: AnnouncementChannel[];
  ai: AiSettings;
}

async function loadPage(signal: AbortSignal): Promise<PageData> {
  const [notices, channels, ai] = await Promise.all([
    listNotices(signal),
    listChannels(signal),
    getAiSettings(signal),
  ]);
  return { notices, channels, ai };
}

/**
 * Anúncios: o que não depende de funcionário. Datas fixas que voltam todo ano (Dia da
 * Consciência Negra, aniversário da empresa) e avisos de um dia só (confraternização).
 */
export default function Notices() {
  const { state, reload } = useApiResource(loadPage);
  return (
    <LoadState state={state} onRetry={reload}>
      {(data) => <NoticesView initial={data} />}
    </LoadState>
  );
}

const NEW = "new";

function NoticesView({ initial }: { initial: PageData }) {
  const [notices, setNotices] = useState(initial.notices);
  // /anuncios?id=<id> (ex.: "Editar" na agenda) abre aquele item; sem ?id=, o primeiro.
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get("id");
  const [selectedId, setSelectedId] = useState<string>(() =>
    initial.notices.some((notice) => notice.id === requestedId)
      ? requestedId!
      : (initial.notices[0]?.id ?? NEW),
  );
  const [dirty, setDirty] = useState(false);
  const today = toIso(new Date());

  const yearly = notices.filter((notice) => notice.recurrence === "YEARLY");
  const once = notices.filter((notice) => notice.recurrence === "ONCE");
  const selected = notices.find((notice) => notice.id === selectedId) ?? null;

  function select(id: string) {
    if (id === selectedId) return;
    if (
      dirty &&
      !window.confirm("Descartar as alterações que não foram salvas?")
    )
      return;
    setDirty(false);
    setSelectedId(id);
    showEditor();
  }

  /** No celular, a lista fica em cima e o formulário embaixo: rola até o formulário escolhido. */
  const editorRef = useRef<HTMLDivElement>(null);
  function showEditor() {
    if (!window.matchMedia("(max-width: 960px)").matches) return;
    requestAnimationFrame(() =>
      editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  // A URL acompanha o item aberto: recarregar a página ou copiar o link mantém a seleção.
  useEffect(() => {
    const id = selectedId === NEW ? null : selectedId;
    if (searchParams.get("id") === id) return;
    setSearchParams(id ? { id } : {}, { replace: true });
  }, [selectedId, searchParams, setSearchParams]);

  // Veio de um link com ?id= (ex.: agenda): no celular, rola direto até o formulário.
  useEffect(() => {
    if (requestedId) showEditor();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só na abertura da tela
  }, []);

  function saved(notice: Notice) {
    setNotices((list) =>
      list.some((item) => item.id === notice.id)
        ? list.map((item) => (item.id === notice.id ? notice : item))
        : [...list, notice],
    );
    setDirty(false);
    setSelectedId(notice.id);
  }

  function removed(id: string) {
    const rest = notices.filter((item) => item.id !== id);
    setNotices(rest);
    setDirty(false);
    setSelectedId(rest[0]?.id ?? NEW);
  }

  const pad = (value: number) => String(value).padStart(2, "0");
  const item = (notice: Notice) => {
    const past =
      notice.recurrence === "ONCE" &&
      `${notice.year}-${pad(notice.month)}-${pad(notice.day)}` < today;
    return (
      <li key={notice.id}>
        <Style.ListItem
          type="button"
          $selected={notice.id === selectedId}
          aria-current={notice.id === selectedId || undefined}
          onClick={() => select(notice.id)}
        >
          <span aria-hidden>{notice.emoji}</span>
          <strong>
            {pad(notice.day)}/{pad(notice.month)} · {notice.title}
          </strong>
          <StatusBadge $on={notice.active && !past}>
            {past ? "Passou" : notice.active ? "Ativo" : "Pausado"}
          </StatusBadge>
        </Style.ListItem>
      </li>
    );
  };

  return (
    <Style.Layout>
      <Style.Sidebar aria-label="Anúncios">
        <Style.SidebarHeader>
          <h1>Anúncios</h1>
          <Button type="button" onClick={() => select(NEW)}>
            + Novo
          </Button>
        </Style.SidebarHeader>

        <Style.Group>Todo ano</Style.Group>
        <Style.List>{yearly.map(item)}</Style.List>
        {yearly.length === 0 && (
          <Style.EmptyHint>
            Ex.: Dia da Consciência Negra, aniversário da empresa.
          </Style.EmptyHint>
        )}

        <Style.Group>Avisos de um dia só</Style.Group>
        <Style.List>
          {once.map(item)}
          {selectedId === NEW && (
            <li>
              <Style.ListItem type="button" $selected aria-current>
                <span aria-hidden>📣</span>
                <strong>Novo anúncio</strong>
              </Style.ListItem>
            </li>
          )}
        </Style.List>
        {once.length === 0 && selectedId !== NEW && (
          <Style.EmptyHint>
            Ex.: confraternização de fim de ano, mudança de escritório.
          </Style.EmptyHint>
        )}
      </Style.Sidebar>

      <Style.EditorSlot ref={editorRef}>
        <NoticeEditor
          key={selectedId}
          notice={selected}
          channels={initial.channels}
          ai={initial.ai}
          onDirtyChange={setDirty}
          onSaved={saved}
          onAiTextSaved={(notice) =>
            setNotices((list) => list.map((item) => (item.id === notice.id ? notice : item)))
          }
          onDeleted={removed}
        />
      </Style.EditorSlot>
    </Style.Layout>
  );
}

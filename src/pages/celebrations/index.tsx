import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import LoadState from "../../components/load-state";
import { useApiResource } from "../../hooks/useApiResource";
import { getAiSettings, type AiSettings } from "../../services/ai-settings";
import {
  listTemplates,
  listUpcoming,
  type CelebrationTemplate,
} from "../../services/celebrations";
import {
  listChannels,
  type AnnouncementChannel,
} from "../../services/channels";
import { getEmployeeTable, type EmployeeTable } from "../../services/employees";
import { Button, StatusBadge } from "../../styles/ui";
import TemplateEditor from "./editor";
import PendingPublications, { PENDING_DAYS } from "./pending";
import * as PendingStyle from "./pending-styled";
import * as Style from "./styled";

interface PageData {
  templates: CelebrationTemplate[];
  table: EmployeeTable;
  channels: AnnouncementChannel[];
  ai: AiSettings;
}

/** Função de módulo = referência estável, exigida pelo useApiResource. */
async function loadPage(signal: AbortSignal): Promise<PageData> {
  const [templates, table, channels, ai] = await Promise.all([
    listTemplates(signal),
    getEmployeeTable(signal),
    listChannels(signal),
    getAiSettings(signal),
  ]);
  return { templates, table, channels, ai };
}

/** Publicações pendentes de todas as celebrações: carrega à parte, sem atrasar o formulário. */
function loadUpcoming(signal: AbortSignal) {
  return listUpcoming(PENDING_DAYS, signal);
}

/**
 * Celebrações: as regras que valem para todos os funcionários. "Aniversário" = todo ano na
 * Data de Nascimento, às 09:00, no canal Geral. Cada funcionário com a data preenchida
 * entra sozinho na Agenda.
 */
export default function Celebrations() {
  const { state, reload } = useApiResource(loadPage);
  return (
    <LoadState state={state} onRetry={reload}>
      {(data) => <CelebrationsView initial={data} />}
    </LoadState>
  );
}

const NEW = "new";

function CelebrationsView({ initial }: { initial: PageData }) {
  const [templates, setTemplates] = useState(initial.templates);
  // /celebracoes?id=<id> (ex.: "Editar" na agenda) abre aquele item; sem ?id=, o primeiro.
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get("id");
  const [selectedId, setSelectedId] = useState<string>(() =>
    initial.templates.some((template) => template.id === requestedId)
      ? requestedId!
      : (initial.templates[0]?.id ?? NEW),
  );
  const [dirty, setDirty] = useState(false);
  // Salvar ou excluir muda as datas: a lista de pendentes é recarregada.
  const upcoming = useApiResource(loadUpcoming);

  const presets = templates.filter((template) => template.preset);
  const custom = templates.filter((template) => !template.preset);
  const selected =
    templates.find((template) => template.id === selectedId) ?? null;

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

  function saved(template: CelebrationTemplate) {
    setTemplates((list) =>
      list.some((item) => item.id === template.id)
        ? list.map((item) => (item.id === template.id ? template : item))
        : [...list, template],
    );
    setDirty(false);
    setSelectedId(template.id);
    upcoming.reload();
  }

  function removed(id: string) {
    const rest = templates.filter((item) => item.id !== id);
    setTemplates(rest);
    setDirty(false);
    setSelectedId(rest[0]?.id ?? NEW);
    upcoming.reload();
  }

  const item = (template: CelebrationTemplate) => (
    <li key={template.id}>
      <Style.ListItem
        type="button"
        $selected={template.id === selectedId}
        aria-current={template.id === selectedId || undefined}
        onClick={() => select(template.id)}
      >
        <span aria-hidden>{template.emoji}</span>
        <strong>{template.name}</strong>
        <StatusBadge $on={template.active}>
          {template.active ? "Ativa" : "Pausada"}
        </StatusBadge>
      </Style.ListItem>
    </li>
  );

  return (
    <PendingStyle.PageLayout>
      <Style.Sidebar aria-label="Celebrações">
        <Style.SidebarHeader>
          <h1>Celebrações</h1>
          <Button type="button" onClick={() => select(NEW)}>
            + Nova
          </Button>
        </Style.SidebarHeader>

        <Style.Group>Padrão</Style.Group>
        <Style.List>{presets.map(item)}</Style.List>

        <Style.Group>Personalizadas</Style.Group>
        <Style.List>
          {custom.map(item)}
          {selectedId === NEW && (
            <li>
              <Style.ListItem type="button" $selected aria-current>
                <span aria-hidden>✨</span>
                <strong>Nova celebração</strong>
              </Style.ListItem>
            </li>
          )}
        </Style.List>
        {custom.length === 0 && selectedId !== NEW && (
          <Style.EmptyHint>
            Crie uma, como “Aniversário + hobby” ou “10 anos de casa”.
          </Style.EmptyHint>
        )}
      </Style.Sidebar>

      {/*
        Pendentes: em tela larga, a 3ª coluna; em tela estreita/celular, o botão `openButton`
        acima do formulário, que abre uma janela. key: trocar de celebração fecha a janela.
      */}
      <PendingPublications
        key={selectedId}
        template={selected}
        upcoming={upcoming.state}
        onRetry={upcoming.reload}
      >
        {(openButton) => (
          <Style.EditorSlot ref={editorRef}>
            {openButton}
            {/* key: trocar de celebração recria o formulário com os valores dela. */}
            <TemplateEditor
              key={selectedId}
              template={selected}
              fields={initial.table.fields}
              employees={initial.table.employees}
              channels={initial.channels}
              ai={initial.ai}
              onDirtyChange={setDirty}
              onSaved={saved}
              onDeleted={removed}
            />
          </Style.EditorSlot>
        )}
      </PendingPublications>
    </PendingStyle.PageLayout>
  );
}

import type { AiTestResult, GreetingLength } from "./ai-settings";
import { apiFetch, apiUpload, apiUrl } from "./api";

/** Pessoa marcada com @ no texto-base: "{@Diego Manarelli}" vira a @menção no Teams. */
export interface Mention {
  aadObjectId: string;
  name: string;
}

/** ANNUAL: todo ano na data. AFTER_DAYS: uma vez, N dias depois da data (0 = no próprio dia). */
export type CelebrationRule = "ANNUAL" | "AFTER_DAYS";

/**
 * Celebração (modelo): vale para todo funcionário que tem a data e se encaixa na regra.
 * `preset` preenchido = celebração padrão (pode ser editada e pausada, não excluída).
 */
export interface CelebrationTemplate {
  id: string;
  preset: string | null;
  emoji: string;
  name: string;
  active: boolean;
  rule: CelebrationRule;
  /** "birthDate", "hireDate" ou o id de um campo personalizado de data. */
  dateField: string;
  minYears: number;
  milestones: number[];
  offsetDays: number;
  /** null: todos os canais configurados. */
  channelId: string | null;
  /** "09:00" */
  time: string;
  useAi: boolean;
  aiInstructions: string | null;
  /** Pedido à IA editado no painel. null: o pedido automático. */
  aiPrompt: string | null;
  /** Tamanho da mensagem da IA. */
  aiLength: GreetingLength;
  /** Tons sorteados a cada mensagem. Vazio: os tons padrão. */
  aiTones: string[];
  baseText: string;
  /** Pessoas marcadas com {@Nome} no texto-base. */
  mentions: Mention[];
  /** Imagem do post ("<organização>/<arquivo>.png"). null: sem imagem. */
  imageFile: string | null;
}

export type CelebrationTemplateInput = Omit<CelebrationTemplate, "id" | "preset">;

export const listTemplates = (signal?: AbortSignal) => apiFetch<CelebrationTemplate[]>("/celebrations", { signal });

export const createTemplate = (input: CelebrationTemplateInput) =>
  apiFetch<CelebrationTemplate>("/celebrations", { method: "POST", body: input });

export const updateTemplate = (id: string, input: CelebrationTemplateInput) =>
  apiFetch<CelebrationTemplate>(`/celebrations/${encodeURIComponent(id)}`, { method: "PUT", body: input });

export const deleteTemplate = (id: string) =>
  apiFetch<void>(`/celebrations/${encodeURIComponent(id)}`, { method: "DELETE" });

/** YEARLY: todo ano no dia/mês. ONCE: só no dia/mês/ano informado. */
export type NoticeRecurrence = "YEARLY" | "ONCE";

/** Anúncio: data fixa (Dia da Consciência Negra) ou aviso avulso (confraternização). */
export interface Notice {
  id: string;
  emoji: string;
  title: string;
  active: boolean;
  recurrence: NoticeRecurrence;
  day: number;
  month: number;
  year: number | null;
  time: string;
  channelId: string | null;
  useAi: boolean;
  aiInstructions: string | null;
  /** Pedido à IA editado no painel. null: o pedido automático. */
  aiPrompt: string | null;
  /** Tamanho da mensagem da IA. */
  aiLength: GreetingLength;
  /** Tons sorteados a cada mensagem. Vazio: os tons padrão. */
  aiTones: string[];
  baseText: string;
  /** Pessoas marcadas com {@Nome} no texto-base. */
  mentions: Mention[];
  /** Imagem do post ("<organização>/<arquivo>.png"). null: sem imagem. */
  imageFile: string | null;
  /**
   * Mensagem da IA fixada no anúncio: sai exatamente assim. O backend guarda com
   * "{marcado1}" no lugar de "@Diego Manarelli". null: a IA escreve na hora de publicar.
   */
  aiText: string | null;
}

export type NoticeInput = Omit<Notice, "id">;

export const listNotices = (signal?: AbortSignal) => apiFetch<Notice[]>("/notices", { signal });

export const createNotice = (input: NoticeInput) => apiFetch<Notice>("/notices", { method: "POST", body: input });

export const updateNotice = (id: string, input: NoticeInput) =>
  apiFetch<Notice>(`/notices/${encodeURIComponent(id)}`, { method: "PUT", body: input });

/** Fixa (ou limpa, com null) só a mensagem da IA do anúncio, sem salvar o resto do formulário. */
export const saveNoticeAiText = (id: string, aiText: string | null, mentions: Mention[]) =>
  apiFetch<Notice>(`/notices/${encodeURIComponent(id)}/ai-text`, {
    method: "PUT",
    body: { aiText, mentions },
  });

export const deleteNotice = (id: string) => apiFetch<void>(`/notices/${encodeURIComponent(id)}`, { method: "DELETE" });

/** Uma publicação prevista (ou já feita): "Aniversário da Beatriz, 17/11 às 09:00". */
export interface AgendaItem {
  key: string;
  date: string; // "2026-11-17"
  time: string; // "09:00"
  daysUntil: number;
  kind: "celebration" | "notice";
  emoji: string;
  title: string;
  label: string;
  personName: string | null;
  employeeId: string | null;
  templateId: string | null;
  noticeId: string | null;
  channelId: string | null;
  channelLabel: string;
  years: number | null;
  /** Texto-base já preenchido. */
  message: string;
  /** O que a IA recebe. null: publica o texto-base. */
  aiPrompt: string | null;
  /**
   * Mensagem editada só para este dia, com os nomes (ex.: "Parabéns, @Victor Almeida!").
   * null: sai a mensagem automática (IA ou texto-base).
   */
  customMessage: string | null;
  /** Só anúncios: a mensagem da IA fixada no anúncio, com os nomes. */
  fixedMessage: string | null;
  /**
   * "custom": a mensagem editada para este dia; "fixed": a da IA fixada no anúncio;
   * "ai": a IA escreve na hora; "text": o texto-base.
   */
  writtenBy: "custom" | "fixed" | "ai" | "text";
  /** Quando saiu no Teams (ISO). null: ainda não publicada. */
  postedAt: string | null;
  /** O texto que saiu no Teams. null: não publicada (ou publicada antes de o texto ser guardado). */
  postedMessage: string | null;
}

/** GET /agenda?from=2026-11-08&to=2026-12-12 (no máximo 120 dias). */
export const getAgenda = (from: string, to: string, signal?: AbortSignal) =>
  apiFetch<AgendaItem[]>(`/agenda?${new URLSearchParams({ from, to }).toString()}`, { signal });

export const listUpcoming = (days: number, signal?: AbortSignal) =>
  apiFetch<AgendaItem[]>(`/agenda/upcoming?days=${days}`, { signal });

/**
 * Pedido de "Gerar exemplo com IA": o formulário como está (sem salvar) e os valores de
 * uma pessoa de exemplo. O nome vira {pessoa} antes de ir para a IA.
 */
export interface AiPreviewInput {
  name: string;
  preset?: string | null;
  baseText: string;
  aiInstructions: string | null;
  aiPrompt: string | null;
  aiLength: GreetingLength;
  aiTones: string[];
  mentions: Mention[];
  values: Record<string, string>;
  years: number | null;
  /** Dia do exemplo ("2026-12-10"): sem ele a IA não sabe a época do ano. */
  date?: string | null;
}

export const previewCelebrationAi = (input: AiPreviewInput) =>
  apiFetch<AiTestResult>("/celebrations/ai-preview", { method: "POST", body: input });

export const previewNoticeAi = (input: AiPreviewInput) =>
  apiFetch<AiTestResult>("/notices/ai-preview", { method: "POST", body: input });

/** O que a IA recebe numa publicação: as regras fixas (system) e o pedido montado do formulário (prompt). */
export interface AiPromptPreview {
  system: string;
  prompt: string;
  /** O pedido automático como modelo ({Ocasião}, {Tom}…): o ponto de partida de quem edita. */
  defaultTemplate: string;
}

/** Não chama a IA: só monta o texto, igual à publicação de verdade (sem custo). */
export const celebrationAiPrompt = (input: AiPreviewInput, signal?: AbortSignal) =>
  apiFetch<AiPromptPreview>("/celebrations/ai-prompt", { method: "POST", body: input, signal });

export const noticeAiPrompt = (input: AiPreviewInput, signal?: AbortSignal) =>
  apiFetch<AiPromptPreview>("/notices/ai-prompt", { method: "POST", body: input, signal });

/** Envia a imagem do post (PNG, JPEG ou GIF, até 3 MB). Devolve o nome a salvar na celebração. */
export const uploadImage = (file: File) => {
  const form = new FormData();
  form.append("file", file);
  return apiUpload<{ imageFile: string }>("/uploads/images", form);
};

/** Link da imagem (o mesmo que o Teams usa, sem login). */
export const imageUrl = (imageFile: string) => apiUrl(`/uploads/${imageFile}`);

/**
 * Exemplo da IA para um item da Agenda. Só identifica o item (data + key): o servidor
 * monta a mensagem como na publicação. Cada chamada é paga (no máximo 10 por minuto).
 */
export const previewAgendaAi = (item: Pick<AgendaItem, "date" | "key">, signal?: AbortSignal) =>
  apiFetch<AiTestResult>("/agenda/ai-preview", {
    method: "POST",
    body: { date: item.date, key: item.key },
    signal,
  });

/**
 * Mensagem própria de UM item, só naquele dia (não muda a celebração). Sai exatamente
 * assim, sem a IA. Devolve o item atualizado.
 */
export const saveAgendaMessage = (item: Pick<AgendaItem, "date" | "key">, text: string) =>
  apiFetch<AgendaItem>("/agenda/message", {
    method: "PUT",
    body: { date: item.date, key: item.key, text },
  });

/** Volta à mensagem automática (IA ou texto-base). Devolve o item atualizado. */
export const removeAgendaMessage = (item: Pick<AgendaItem, "date" | "key">) =>
  apiFetch<AgendaItem>(
    `/agenda/message?${new URLSearchParams({ date: item.date, key: item.key }).toString()}`,
    { method: "DELETE" },
  );

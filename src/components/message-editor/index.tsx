import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { describeError } from "../../hooks/useApiResource";
import type { AiSettings, AiTestResult, GreetingLength } from "../../services/ai-settings";
import {
  imageUrl,
  uploadImage,
  type AiPreviewInput,
  type AiPromptPreview,
  type Mention,
} from "../../services/celebrations";
import { getEmployeeTable } from "../../services/employees";
import FormatToolbar from "../format-toolbar";
import { formatShortcut } from "../format-toolbar/format-field";
import FormattedText from "../formatted-text";
import { Button, Chip, ChipList, ErrorText, Field, Muted, SectionTitle, Toggle } from "../../styles/ui";
import * as Style from "./styled";

export interface MessageValues {
  useAi: boolean;
  aiInstructions: string | null;
  /** Pedido à IA editado à mão. null: o pedido automático. */
  aiPrompt: string | null;
  /** Sem campo na tela: segue o que já estava salvo (ou o padrão) e vai junto ao salvar. */
  aiLength: GreetingLength;
  /** Sem campo na tela. Vazio: os tons padrão, sorteados a cada publicação. */
  aiTones: string[];
  baseText: string;
  /** Pessoas marcadas com {@Nome} no texto-base. */
  mentions: Mention[];
  /** Imagem do post. null: sem imagem. */
  imageFile: string | null;
}

/** "{@Diego Manarelli}" no texto-base (o mesmo formato que o backend lê). */
const MENTION_TOKEN = /\{@([^{}\n]{1,150})\}/g;
const MAX_MENTIONS = 10;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const PEOPLE_SHOWN = 8;

/** Prévia: "{@Diego Manarelli}" → "@Diego Manarelli". */
const withMentionNames = (text: string) => text.replace(MENTION_TOKEN, (_, name: string) => `@${name.trim()}`);

interface Props {
  values: MessageValues;
  onChange: (patch: Partial<MessageValues>) => void;
  /** Marcadores disponíveis, sem chaves: ["Nome", "Anos", "Hobby"]. */
  placeholders: string[];
  /** Texto-base preenchido com um exemplo real. null: sem exemplo para mostrar. */
  example: string | null;
  exampleHint?: string;
  /** Configuração da aba de IA: se está ligada e com chave. */
  ai: AiSettings;
  /** O formulário como está (sem salvar) + os valores de uma pessoa de exemplo. */
  aiRequest: AiPreviewInput;
  /** Gera uma mensagem de exemplo com a IA, com o estilo que está na tela (chamada paga). */
  onPreview: (input: AiPreviewInput) => Promise<AiTestResult>;
  /** Monta o que a IA receberia, sem chamá-la (grátis). */
  loadPrompt: (input: AiPreviewInput, signal: AbortSignal) => Promise<AiPromptPreview>;
  /**
   * Só anúncios: a mensagem da IA fica FIXADA (é a que será publicada). A IA só escreve
   * quando alguém clica em "Gerar"; nada é gerado sozinho. Sem esta prop (celebrações),
   * o exemplo com IA se refaz sozinho a cada alteração.
   */
  fixedText?: {
    value: string | null;
    /** A cada mudança na tela (inclusive enquanto digita). */
    onChange: (text: string | null) => void;
    /** Quando o texto fica pronto: gerado, limpo ou "Pronto" depois de editar. Ex.: salvar no anúncio. */
    onCommit?: (text: string | null) => void;
    /** Situação do salvamento. Ex.: "✓ Mensagem fixada e salva." */
    status?: string | null;
  };
}

const PROMPT_DELAY_MS = 400;
/**
 * O exemplo com IA se refaz sozinho 2,5 s depois da última alteração. É uma chamada paga,
 * e o backend aceita até 10 por minuto: esperar a pessoa parar de digitar evita gastar à toa.
 */
const AI_PREVIEW_DELAY_MS = 2500;
const MAX_PROMPT_LENGTH = 2000;
/** Variáveis do pedido editável; o backend troca cada uma na hora de publicar. */
const PROMPT_VARIABLES = [
  { name: "Ocasião", hint: "O que está sendo celebrado (ex.: aniversário de uma pessoa do time)" },
  {
    name: "Data e época",
    hint: "O dia e a época no Brasil (ex.: 10 de dezembro (no Brasil: primavera; época de Natal e fim de ano))",
  },
  {
    name: "Sobre a pessoa",
    hint: "Primeiro nome, cargo e tempo de casa (ex.: primeiro nome: Beatriz; cargo: Desenvolvedora; tempo de casa: 6 anos)",
  },
  { name: "Orientações", hint: "O campo Orientações para a IA" },
  { name: "Texto-base", hint: "O texto-base, com o nome trocado por {pessoa}" },
  { name: "Tom", hint: "Um dos tons, sorteado a cada publicação" },
];

type Target = "baseText" | "aiInstructions" | "aiPrompt";

/**
 * Bloco "Mensagem" das celebrações e dos anúncios:
 * - "Escrever com IA" (padrão): mostra sempre um exemplo da IA, com a mesma pessoa de
 *   exemplo do texto-base; o texto-base fica oculto até alguém marcar "Editar o texto-base";
 * - IA desligada: o texto-base com os marcadores ({Nome}, {Hobby}…) e o exemplo ao lado;
 * - estilo da IA: orientações e o pedido à IA.
 * Clicar num marcador insere no campo onde o cursor estava (texto-base, por padrão).
 */
export default function MessageEditor({
  values,
  onChange,
  placeholders,
  example,
  exampleHint,
  ai,
  aiRequest,
  onPreview,
  loadPrompt,
  fixedText,
}: Props) {
  const fixedMode = fixedText !== undefined;
  const onFixedChange = fixedText?.onChange;
  const onFixedCommit = fixedText?.onCommit;
  const [editingFixed, setEditingFixed] = useState(false);
  const baseTextRef = useRef<HTMLTextAreaElement>(null);
  const instructionsRef = useRef<HTMLTextAreaElement>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const lastFocused = useRef<Target>("baseText");
  const [previewing, setPreviewing] = useState(false);
  // Texto-base oculto no modo IA até alguém marcar "Editar o texto-base". Com marcações
  // (@) já feitas, começa aberto para elas não ficarem escondidas.
  const [showBaseText, setShowBaseText] = useState(() => !values.useAi || values.mentions.length > 0);
  /** Número da última prévia pedida: uma resposta atrasada de um pedido antigo é ignorada. */
  const previewRun = useRef(0);
  const [preview, setPreview] = useState<AiTestResult | null>(null);
  const [prompt, setPrompt] = useState<AiPromptPreview | null>(null);
  const [promptError, setPromptError] = useState("");
  // "@ Marcar pessoa": os funcionários com conta Microsoft (carregados ao abrir).
  /** Onde a pessoa escolhida entra: no texto-base ({@Nome}) ou na mensagem fixada (@Nome). */
  const [picking, setPicking] = useState<"baseText" | "fixed" | null>(null);
  const fixedTextRef = useRef<HTMLTextAreaElement>(null);
  const [people, setPeople] = useState<Mention[] | null>(null);
  const [peopleError, setPeopleError] = useState("");
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState("");

  // O objeto aiRequest é recriado a cada render; o texto dele só muda quando o formulário muda.
  const requestKey = JSON.stringify(aiRequest);
  const aiActive = ai.enabled && ai.key.source !== "none";

  /** Pede um exemplo à IA com o que está na tela (sem salvar nem publicar). */
  const requestPreview = useCallback(
    async (input: AiPreviewInput) => {
      const run = ++previewRun.current;
      setPreviewing(true);
      try {
        const result = await onPreview(input);
        if (run === previewRun.current) {
          setPreview(result);
          // Anúncio: o texto gerado vira a mensagem fixada (vai junto ao salvar).
          if (result.ok) {
            onFixedChange?.(result.text);
            onFixedCommit?.(result.text);
          }
        }
      } catch (caught) {
        if (run === previewRun.current) setPreview({ ok: false, error: describeError(caught) });
      } finally {
        if (run === previewRun.current) setPreviewing(false);
      }
    },
    [onPreview, onFixedChange, onFixedCommit],
  );

  /**
   * "Exemplo com IA" sempre atualizado: ao abrir e depois de cada alteração (com espera).
   * Anúncios (fixedMode) não: lá a mensagem só muda quando alguém pede.
   */
  useEffect(() => {
    if (!values.useAi || !aiActive || fixedMode) return;
    const timer = setTimeout(
      () => void requestPreview(JSON.parse(requestKey) as AiPreviewInput),
      AI_PREVIEW_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [requestKey, values.useAi, aiActive, fixedMode, requestPreview]);

  /**
   * "O que a IA recebe": remonta 400 ms depois da última tecla. O backend monta com as
   * mesmas funções da publicação, então a prévia nunca diverge do que é enviado.
   * O AbortController cancela a busca anterior se a pessoa continuar digitando.
   */
  useEffect(() => {
    if (!values.useAi) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadPrompt(JSON.parse(requestKey) as AiPreviewInput, controller.signal).then(
        (result) => {
          setPrompt(result);
          setPromptError("");
        },
        (caught: unknown) => {
          if (!controller.signal.aborted) setPromptError(describeError(caught));
        },
      );
    }, PROMPT_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [requestKey, values.useAi, loadPrompt]);

  const editingPrompt = values.aiPrompt !== null;
  const baseTextVisible = !values.useAi || showBaseText;

  /** `into`: onde inserir (padrão: o último campo com o cursor). As variáveis do pedido vão sempre no pedido. */
  function insert(placeholder: string, into: Target = lastFocused.current) {
    const target = into;
    const element = { baseText: baseTextRef, aiInstructions: instructionsRef, aiPrompt: promptRef }[target].current;
    const current = values[target] ?? "";
    const token = `{${placeholder}}`;
    const start = element?.selectionStart ?? current.length;
    const end = element?.selectionEnd ?? current.length;
    onChange({ [target]: current.slice(0, start) + token + current.slice(end) });
    // Devolve o cursor para logo depois do marcador, no próximo quadro (depois do React atualizar).
    requestAnimationFrame(() => {
      element?.focus();
      element?.setSelectionRange(start + token.length, start + token.length);
    });
  }

  async function openPicker(target: "baseText" | "fixed") {
    setPicking((open) => (open === target ? null : target));
    if (people) return;
    try {
      const table = await getEmployeeTable();
      // Só quem tem conta Microsoft pode ser @mencionado no Teams.
      setPeople(
        table.employees
          .filter((employee) => employee.aadObjectId)
          .map((employee) => ({ aadObjectId: employee.aadObjectId!, name: employee.name }))
          .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
      );
    } catch (caught) {
      setPeopleError(describeError(caught));
    }
  }

  /**
   * Marca uma pessoa e guarda quem é ela (a lista `mentions` diz ao Teams QUEM notificar).
   * Texto-base: insere "{@Diego Manarelli}". Mensagem fixada (anúncio): insere "@Diego Manarelli",
   * como a IA escreve; o backend troca pelo marcador e o card faz a @menção.
   */
  function mention(person: Mention) {
    if (picking === "fixed" && fixedText && fixedText.value !== null) {
      const element = fixedTextRef.current;
      const current = fixedText.value;
      const token = `@${person.name}`;
      const start = element?.selectionStart ?? current.length;
      const end = element?.selectionEnd ?? current.length;
      fixedText.onChange(current.slice(0, start) + token + current.slice(end));
      requestAnimationFrame(() => {
        element?.focus();
        element?.setSelectionRange(start + token.length, start + token.length);
      });
    } else {
      insert(`@${person.name}`, "baseText");
    }
    if (!values.mentions.some((item) => item.aadObjectId === person.aadObjectId)) {
      onChange({ mentions: [...values.mentions, person] });
    }
    setPicking(null);
    setQuery("");
  }

  async function chooseImage(file: File | undefined) {
    if (!file) return;
    setImageError("");
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError("A imagem pode ter no máximo 3 MB.");
      return;
    }
    setUploading(true);
    try {
      const { imageFile } = await uploadImage(file);
      onChange({ imageFile });
    } catch (caught) {
      setImageError(describeError(caught));
    } finally {
      setUploading(false);
    }
  }

  const search = query.trim().toLocaleLowerCase("pt-BR");
  const matches = (people ?? [])
    .filter((person) => person.name.toLocaleLowerCase("pt-BR").includes(search))
    .slice(0, PEOPLE_SHOWN);
  const mentionCount = new Set([...values.baseText.matchAll(MENTION_TOKEN)].map((match) => match[1])).size;

  const picker = (
      <Style.MentionPicker>
        <input
          autoFocus
          placeholder="Buscar pelo nome"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setPicking(null);
            if (event.key === "Enter") {
              event.preventDefault(); // Enter marca a primeira pessoa, não envia o formulário
              if (matches[0]) mention(matches[0]);
            }
          }}
        />
        {peopleError ? (
          <small role="alert">{peopleError}</small>
        ) : people === null ? (
          <small>Carregando…</small>
        ) : matches.length === 0 ? (
          <small>Ninguém encontrado. Só funcionários com conta Microsoft podem ser marcados.</small>
        ) : (
          <ul>
            {matches.map((person) => (
              <li key={person.aadObjectId}>
                <button type="button" onClick={() => mention(person)}>
                  {person.name}
                </button>
              </li>
            ))}
          </ul>
        )}
        <small>
          {picking === "fixed"
            ? "No texto fica @Nome; no Teams vira a @menção, e a pessoa é notificada."
            : <>No texto fica {"{@Nome}"}; no Teams vira a @menção, e a pessoa é notificada.</>}
        </small>
      </Style.MentionPicker>
  );

  return (
    <>
      <SectionTitle>Mensagem</SectionTitle>
      <Toggle>
        <input type="checkbox" checked={values.useAi} onChange={(event) => onChange({ useAi: event.target.checked })} />
        <span>
          <strong>Escrever com IA (padrão)</strong>
          <small>
            {fixedMode
              ? "A IA escreve a mensagem quando você pedir, e ela fica fixada: é exatamente o que será publicado."
              : "A IA escreve uma mensagem nova a cada publicação."}{" "}
            Opcional: desligue para publicar exatamente o texto-base, com as variáveis ({"{Nome}"}, {"{Anos}"}…)
            trocadas pelos dados reais.
          </small>
        </span>
      </Toggle>

      {values.useAi && fixedText && (
        <Style.AiExample>
          <Style.ExampleLabel>Mensagem com IA (fixada)</Style.ExampleLabel>
          {preview && !preview.ok && (
            <Style.PreviewResult $ok={false} role="status">
              <strong>Não foi possível gerar a mensagem</strong>
              <p>{preview.error}</p>
            </Style.PreviewResult>
          )}
          {editingFixed && fixedText.value !== null ? (
            <Field>
              Texto que será publicado
              <textarea
                ref={fixedTextRef}
                rows={6}
                maxLength={2000}
                value={fixedText.value}
                onChange={(event) => fixedText.onChange(event.target.value)}
                onKeyDown={(event) => formatShortcut(event, fixedText.onChange)}
                autoFocus
              />
              <FormatToolbar targetRef={fixedTextRef} onChange={fixedText.onChange} />
              <ChipList aria-label="Marcar pessoas">
                <Chip
                  type="button"
                  aria-expanded={picking === "fixed"}
                  disabled={values.mentions.length >= MAX_MENTIONS}
                  title="Marcar uma pessoa: ela recebe a notificação do Teams"
                  onClick={() => void openPicker("fixed")}
                >
                  @ Marcar pessoa
                </Chip>
              </ChipList>
              {picking === "fixed" && picker}
            </Field>
          ) : (
            <Style.Example aria-busy={previewing} role="status">
              {previewing
                ? "Gerando a mensagem com a IA…"
                : fixedText.value !== null
                  ? <FormattedText text={fixedText.value} />
                  : "Nenhuma mensagem gerada ainda. Sem ela, a IA escreve uma na hora de publicar."}
              {values.imageFile && <Style.ExampleImage src={imageUrl(values.imageFile)} alt="Imagem do post" />}
            </Style.Example>
          )}
          {!aiActive && (
            <Style.Warning role="note">
              A IA está {ai.enabled ? "sem API key" : "desligada"} na aba{" "}
              <Link to="/ia">Inteligência artificial</Link>: não dá para gerar agora.
            </Style.Warning>
          )}
          <Style.PreviewRow>
            <Button
              type="button"
              $variant="ghost"
              disabled={previewing || !aiActive}
              onClick={() => {
                setEditingFixed(false);
                void requestPreview(aiRequest);
              }}
            >
              {previewing ? "Gerando…" : fixedText.value ? "↻ Gerar outro" : "✨ Gerar mensagem com IA"}
            </Button>
            {fixedText.value !== null && (
              <Button
                type="button"
                $variant="ghost"
                onClick={() => {
                  if (editingFixed) fixedText.onCommit?.(fixedText.value);
                  setEditingFixed(!editingFixed);
                  setPicking(null);
                }}
              >
                {editingFixed ? "Pronto" : "✏️ Editar texto"}
              </Button>
            )}
            {fixedText.value !== null && (
              <Button
                type="button"
                $variant="ghost"
                onClick={() => {
                  setEditingFixed(false);
                  fixedText.onChange(null);
                  fixedText.onCommit?.(null);
                }}
              >
                Limpar
              </Button>
            )}
            <Muted style={{ fontSize: "0.8rem" }}>
              {fixedText.status ?? "Só muda quando você gerar outra ou editar."}
            </Muted>
          </Style.PreviewRow>
        </Style.AiExample>
      )}

      {values.useAi && !fixedText && (
        <Style.AiExample>
          <Style.ExampleLabel>Exemplo com IA</Style.ExampleLabel>
          {!aiActive ? (
            <Style.Warning role="note">
              A IA está {ai.enabled ? "sem API key" : "desligada"} na aba{" "}
              <Link to="/ia">Inteligência artificial</Link>: por enquanto, sai o texto-base.
            </Style.Warning>
          ) : preview && !preview.ok ? (
            <Style.PreviewResult $ok={false} role="status">
              <strong>Não foi possível gerar o exemplo</strong>
              <p>{preview.error}</p>
            </Style.PreviewResult>
          ) : (
            <Style.Example aria-busy={previewing} role="status">
              {preview?.ok ? <FormattedText text={preview.text} /> : "Gerando um exemplo com a IA…"}
              {values.imageFile && <Style.ExampleImage src={imageUrl(values.imageFile)} alt="Imagem do post" />}
            </Style.Example>
          )}
          {aiActive && (
            <Style.PreviewRow>
              <Button
                type="button"
                $variant="ghost"
                disabled={previewing}
                onClick={() => void requestPreview(aiRequest)}
              >
                {previewing ? "Gerando…" : "↻ Gerar outro"}
              </Button>
              <Muted style={{ fontSize: "0.8rem" }}>
                {exampleHint ? `${exampleHint} ` : ""}A cada publicação a IA escreve um texto novo; este é só um
                exemplo. Atualiza sozinho quando você muda o formulário.
              </Muted>
            </Style.PreviewRow>
          )}
        </Style.AiExample>
      )}

      {values.useAi && (
        <Toggle>
          <input type="checkbox" checked={showBaseText} onChange={(event) => setShowBaseText(event.target.checked)} />
          <span>
            <strong>Editar o texto-base</strong>
            <small>
              Referência para a IA e texto publicado se ela falhar. É também onde se marcam pessoas (@ Marcar pessoa).
            </small>
          </span>
        </Toggle>
      )}

      {baseTextVisible && (
        <>
        <Style.TextAndExample>
          <Field>
            Texto-base
            <textarea
              ref={baseTextRef}
              rows={4}
              maxLength={1000}
              value={values.baseText}
              onFocus={() => (lastFocused.current = "baseText")}
              onChange={(event) => onChange({ baseText: event.target.value })}
              onKeyDown={(event) => formatShortcut(event, (baseText) => onChange({ baseText }))}
            />
            <FormatToolbar targetRef={baseTextRef} onChange={(baseText) => onChange({ baseText })} />
          </Field>
          <div>
            <Style.ExampleLabel>
              {values.useAi ? "Exemplo do texto-base (se a IA falhar)" : "Exemplo"}
            </Style.ExampleLabel>
            <Style.Example>
              {example === null ? (
                "Sem exemplo: ninguém tem essa data preenchida ainda."
              ) : (
                <FormattedText text={withMentionNames(example)} />
              )}
              {values.imageFile && <Style.ExampleImage src={imageUrl(values.imageFile)} alt="Imagem do post" />}
            </Style.Example>
            {exampleHint && <Style.Hint>{exampleHint}</Style.Hint>}
          </div>
        </Style.TextAndExample>

        <ChipList aria-label="Marcadores" style={{ marginTop: 10 }}>
          {placeholders.map((name) => (
            <Chip key={name} type="button" onClick={() => insert(name)} title={`Inserir {${name}}`}>
              {`{${name}}`}
            </Chip>
          ))}
          <Chip
            type="button"
            aria-expanded={picking === "baseText"}
            disabled={mentionCount >= MAX_MENTIONS}
            title="Marcar uma pessoa: ela recebe a notificação do Teams"
            onClick={() => void openPicker("baseText")}
          >
            @ Marcar pessoa
          </Chip>
        </ChipList>

        {picking === "baseText" && picker}

        </>
      )}

      <SectionTitle>Imagem</SectionTitle>
      <Style.ImageRow>
        {values.imageFile && <img src={imageUrl(values.imageFile)} alt="Imagem do post" />}
        <Button as="label" $variant="ghost" style={{ cursor: uploading ? "wait" : "pointer" }}>
          {uploading ? "Enviando…" : values.imageFile ? "Trocar imagem" : "🖼️ Escolher imagem"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/gif"
            hidden
            disabled={uploading}
            onChange={(event) => {
              void chooseImage(event.target.files?.[0]);
              event.target.value = ""; // permite escolher o mesmo arquivo de novo
            }}
          />
        </Button>
        {values.imageFile && (
          <Style.LinkButton type="button" onClick={() => onChange({ imageFile: null })}>
            Remover imagem
          </Style.LinkButton>
        )}
        <Muted style={{ fontSize: "0.8rem" }}>
          PNG, JPEG ou GIF, até 3 MB. Vai abaixo do texto, no mesmo post. Não use imagens confidenciais: quem tiver o
          link consegue abrir.
        </Muted>
      </Style.ImageRow>
      {imageError && <ErrorText role="alert">{imageError}</ErrorText>}

      {values.useAi && <SectionTitle>Estilo da IA</SectionTitle>}
      {values.useAi && (
        <Style.AiBlock>

          <Field>
            Orientações para a IA
            <textarea
              ref={instructionsRef}
              rows={2}
              maxLength={500}
              value={values.aiInstructions ?? ""}
              placeholder="Ex.: Tom próximo e leve, valorize o trabalho em equipe. Cite o hobby ({Hobby}) de um jeito divertido."
              onFocus={() => (lastFocused.current = "aiInstructions")}
              onChange={(event) => onChange({ aiInstructions: event.target.value })}
            />
            <small>
              {(values.aiInstructions ?? "").length}/500 · A IA recebe só o primeiro nome (o completo vira @menção); frases com links,
              @menções ou longas demais são descartadas.
            </small>
          </Field>

          <Style.PromptBox open>
            <summary>O que a IA recebe</summary>
            <Muted style={{ fontSize: "0.8rem" }}>
              Atualiza enquanto você edita. O nome nunca vai para a IA: {"{pessoa}"} vira a @menção na hora de
              publicar, e {"{primeiro_nome}"} vira o primeiro nome.
            </Muted>
            {editingPrompt ? (
              <Field style={{ marginTop: 10 }}>
                Pedido à IA (editado)
                <textarea
                  ref={promptRef}
                  rows={6}
                  maxLength={MAX_PROMPT_LENGTH}
                  value={values.aiPrompt ?? ""}
                  onFocus={() => (lastFocused.current = "aiPrompt")}
                  onChange={(event) => onChange({ aiPrompt: event.target.value })}
                />
                <ChipList aria-label="Variáveis do pedido" style={{ marginTop: 6 }}>
                  {PROMPT_VARIABLES.map((variable) => (
                    <Chip
                      key={variable.name}
                      type="button"
                      title={variable.hint}
                      onClick={() => insert(variable.name, "aiPrompt")}
                    >
                      {`{${variable.name}}`}
                    </Chip>
                  ))}
                </ChipList>
                <small>
                  {(values.aiPrompt ?? "").length}/{MAX_PROMPT_LENGTH} · Os marcadores de cima ({"{Hobby}"}, {"{Nome}"}…)
                  também valem. Sem {"{Tom}"}, o tom vai numa linha no fim. As regras fixas e a conferência da resposta
                  continuam valendo.{" "}
                  <Style.LinkButton type="button" onClick={() => onChange({ aiPrompt: null })}>
                    Voltar ao pedido automático
                  </Style.LinkButton>
                </small>
              </Field>
            ) : (
              <Style.PreviewRow style={{ marginTop: 8 }}>
                <Button
                  type="button"
                  $variant="ghost"
                  disabled={!prompt}
                  onClick={() => {
                    onChange({ aiPrompt: prompt?.defaultTemplate ?? "" });
                    requestAnimationFrame(() => promptRef.current?.focus());
                  }}
                >
                  ✏️ Editar o pedido
                </Button>
                <Muted style={{ fontSize: "0.8rem" }}>Pedido automático, montado com os campos acima.</Muted>
              </Style.PreviewRow>
            )}

            {promptError ? (
              <Style.PromptText role="alert">{promptError}</Style.PromptText>
            ) : prompt ? (
              <>
                {editingPrompt && (
                  <Style.ExampleLabel style={{ marginTop: 10 }}>Como fica, com o exemplo</Style.ExampleLabel>
                )}
                <Style.PromptText aria-label="Pedido enviado à IA">{prompt.prompt}</Style.PromptText>
                <details>
                  <summary>Regras fixas do Celebre (valem para toda mensagem)</summary>
                  <Style.PromptText aria-label="Regras enviadas à IA">{prompt.system}</Style.PromptText>
                </details>
              </>
            ) : (
              <Muted style={{ fontSize: "0.8rem" }}>Montando…</Muted>
            )}
          </Style.PromptBox>

        </Style.AiBlock>
      )}
    </>
  );
}

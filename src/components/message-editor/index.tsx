import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { describeError } from "../../hooks/useApiResource";
import type { AiSettings, AiTestResult, GreetingLength } from "../../services/ai-settings";
import type { AiPreviewInput, AiPromptPreview } from "../../services/celebrations";
import { Button, Chip, ChipList, Field, FormRow, Muted, SectionTitle, Toggle } from "../../styles/ui";
import { collapseSpaces } from "../../utils/format";
import * as Style from "./styled";

const MAX_TONES = 10;

export interface MessageValues {
  useAi: boolean;
  aiInstructions: string | null;
  /** Pedido à IA editado à mão. null: o pedido automático. */
  aiPrompt: string | null;
  aiLength: GreetingLength;
  /** Vazio: os tons padrão. */
  aiTones: string[];
  baseText: string;
}

interface Props {
  values: MessageValues;
  onChange: (patch: Partial<MessageValues>) => void;
  /** Marcadores disponíveis, sem chaves: ["Nome", "Anos", "Hobby"]. */
  placeholders: string[];
  /** Texto-base preenchido com um exemplo real. null: sem exemplo para mostrar. */
  example: string | null;
  exampleHint?: string;
  /** Configuração da aba de IA: se está ligada, tamanhos e tons padrão. */
  ai: AiSettings;
  /** O formulário como está (sem salvar) + os valores de uma pessoa de exemplo. */
  aiRequest: AiPreviewInput;
  /** Gera uma mensagem de exemplo com a IA, com o estilo que está na tela (chamada paga). */
  onPreview: (input: AiPreviewInput) => Promise<AiTestResult>;
  /** Monta o que a IA receberia, sem chamá-la (grátis). */
  loadPrompt: (input: AiPreviewInput, signal: AbortSignal) => Promise<AiPromptPreview>;
}

const PROMPT_DELAY_MS = 400;
const MAX_PROMPT_LENGTH = 2000;
/** Variáveis do pedido editável; o backend troca cada uma na hora de publicar. */
const PROMPT_VARIABLES = [
  { name: "Ocasião", hint: "O que está sendo celebrado (ex.: aniversário de uma pessoa do time)" },
  { name: "Orientações", hint: "O campo Orientações para a IA" },
  { name: "Texto-base", hint: "O texto-base, com o nome trocado por {pessoa}" },
  { name: "Tom", hint: "Um dos tons, sorteado a cada publicação" },
];

type Target = "baseText" | "aiInstructions" | "aiPrompt";

/**
 * Bloco "Mensagem" das celebrações e dos anúncios:
 * - texto-base com os marcadores ({Nome}, {Hobby}…) e o exemplo ao lado;
 * - estilo da IA desta celebração: tamanho, orientações e tons sorteados;
 * - "Gerar exemplo com IA", para ver o resultado antes de salvar.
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
}: Props) {
  const baseTextRef = useRef<HTMLTextAreaElement>(null);
  const instructionsRef = useRef<HTMLTextAreaElement>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const lastFocused = useRef<Target>("baseText");
  const [newTone, setNewTone] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const [preview, setPreview] = useState<AiTestResult | null>(null);
  const [prompt, setPrompt] = useState<AiPromptPreview | null>(null);
  const [promptError, setPromptError] = useState("");

  // O objeto aiRequest é recriado a cada render; o texto dele só muda quando o formulário muda.
  const requestKey = JSON.stringify(aiRequest);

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

  const aiActive = ai.enabled && ai.key.source !== "none";
  const editingPrompt = values.aiPrompt !== null;
  const tones = values.aiTones.length > 0 ? values.aiTones : ai.defaultTones;
  const usingDefaultTones = values.aiTones.length === 0;
  const selectedLength = ai.lengths.find((length) => length.id === values.aiLength);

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

  /** Os tons padrão viram uma lista editável assim que a pessoa mexe neles. */
  function setTones(next: string[]) {
    const same = next.length === ai.defaultTones.length && next.every((tone, i) => tone === ai.defaultTones[i]);
    onChange({ aiTones: same ? [] : next });
  }

  function addTone() {
    const tone = collapseSpaces(newTone).toLowerCase();
    if (!tone || tones.includes(tone) || tones.length >= MAX_TONES) return;
    setTones([...tones, tone]);
    setNewTone("");
  }

  async function generate() {
    setPreviewing(true);
    setPreview(null);
    try {
      setPreview(await onPreview(aiRequest));
    } catch (caught) {
      setPreview({ ok: false, error: describeError(caught) });
    } finally {
      setPreviewing(false);
    }
  }

  return (
    <>
      <SectionTitle>Mensagem</SectionTitle>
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
          />
        </Field>
        <div>
          <Style.ExampleLabel>Exemplo</Style.ExampleLabel>
          <Style.Example>{example ?? "Sem exemplo: ninguém tem essa data preenchida ainda."}</Style.Example>
          {exampleHint && <Style.Hint>{exampleHint}</Style.Hint>}
        </div>
      </Style.TextAndExample>

      <ChipList aria-label="Marcadores" style={{ marginTop: 10 }}>
        {placeholders.map((name) => (
          <Chip key={name} type="button" onClick={() => insert(name)} title={`Inserir {${name}}`}>
            {`{${name}}`}
          </Chip>
        ))}
      </ChipList>

      <SectionTitle>Estilo da IA</SectionTitle>
      <Toggle>
        <input type="checkbox" checked={values.useAi} onChange={(event) => onChange({ useAi: event.target.checked })} />
        <span>
          <strong>Escrever com IA</strong>
          <small>
            A IA escreve uma mensagem nova a cada publicação, usando o texto-base como referência. Desligado (ou se a
            IA falhar), sai exatamente o texto-base.
          </small>
        </span>
      </Toggle>

      {values.useAi && (
        <Style.AiBlock>
          {!aiActive && (
            <Style.Warning role="note">
              A IA está {ai.enabled ? "sem API key" : "desligada"} na aba{" "}
              <Link to="/ia">Inteligência artificial</Link>: por enquanto, sai o texto-base.
            </Style.Warning>
          )}

          <FormRow $columns={2}>
            <Field>
              Tamanho da mensagem
              <select
                value={values.aiLength}
                onChange={(event) => onChange({ aiLength: event.target.value as GreetingLength })}
              >
                {ai.lengths.map((length) => (
                  <option key={length.id} value={length.id}>
                    {length.label}
                  </option>
                ))}
              </select>
              {selectedLength && <small>{selectedLength.hint}</small>}
            </Field>
            <div>
              <Style.Label>Tons sorteados a cada mensagem</Style.Label>
              <Style.Tones aria-label="Tons">
                {tones.map((tone) => (
                  <li key={tone}>
                    {tone}
                    <button
                      type="button"
                      aria-label={`Remover o tom ${tone}`}
                      disabled={tones.length === 1}
                      onClick={() => setTones(tones.filter((item) => item !== tone))}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </Style.Tones>
              <Style.AddTone>
                <input
                  maxLength={40}
                  placeholder="Novo tom, ex.: inspirador"
                  value={newTone}
                  disabled={tones.length >= MAX_TONES}
                  onChange={(event) => setNewTone(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault(); // Enter aqui adiciona o tom, não envia o formulário
                      addTone();
                    }
                  }}
                />
                <Button type="button" $variant="ghost" onClick={addTone} disabled={!newTone.trim()}>
                  Adicionar
                </Button>
              </Style.AddTone>
              <Muted style={{ fontSize: "0.8rem" }}>
                {usingDefaultTones ? (
                  "Tons padrão. "
                ) : (
                  <>
                    <Style.LinkButton type="button" onClick={() => onChange({ aiTones: [] })}>
                      Voltar aos tons padrão
                    </Style.LinkButton>{" "}
                  </>
                )}
                Até {MAX_TONES}; um é sorteado a cada publicação.
              </Muted>
            </div>
          </FormRow>

          <Field style={{ marginTop: 12 }}>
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
              {(values.aiInstructions ?? "").length}/500 · A IA nunca recebe o nome da pessoa; frases com links,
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

          <Style.PreviewRow>
            <Button type="button" $variant="ghost" disabled={previewing || !aiActive} onClick={() => void generate()}>
              {previewing ? "Gerando…" : "✨ Gerar exemplo com IA"}
            </Button>
            <Muted style={{ fontSize: "0.85rem" }}>
              Usa o estilo que está na tela, sem salvar nem publicar. Cada exemplo é uma chamada paga.
            </Muted>
          </Style.PreviewRow>
          {preview && (
            <Style.PreviewResult $ok={preview.ok} role="status">
              {preview.ok ? (
                <>
                  <strong>Exemplo da IA</strong>
                  <p>{preview.text}</p>
                </>
              ) : (
                <>
                  <strong>Não funcionou</strong>
                  <p>{preview.error}</p>
                </>
              )}
            </Style.PreviewResult>
          )}
        </Style.AiBlock>
      )}
    </>
  );
}

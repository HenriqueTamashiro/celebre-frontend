import { useState, type FormEvent } from "react";
import LoadState from "../../components/load-state";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import {
  getAiSettings,
  testAiSettings,
  updateAiSettings,
  type AiKeySource,
  type AiSettings,
  type AiSettingsChange,
  type AiTestResult,
  type GreetingLength,
} from "../../services/ai-settings";
import { Button, Card, CardHeader, ErrorText, Field, Muted, PageHeader } from "../../styles/ui";
import * as Style from "./styled";

const MAX_INSTRUCTIONS = 500;
const MAX_TONES = 10;

const KEY_SOURCE_LABEL: Record<AiKeySource, string> = {
  panel: "Chave salva no painel",
  env: "Chave do servidor (.env)",
  none: "Nenhuma chave configurada",
};

/** Rota /ia. Carrega a configuração e entrega ao formulário. */
export default function AiSettingsPage() {
  const { state, reload } = useApiResource(getAiSettings);

  return (
    <>
      <PageHeader>
        <div>
          <h1>Inteligência artificial</h1>
          <Muted>Como a IA escreve a frase de parabéns dos cards no Teams.</Muted>
        </div>
      </PageHeader>
      <LoadState state={state} onRetry={reload}>
        {(settings) => <AiSettingsForm initial={settings} />}
      </LoadState>
    </>
  );
}

interface FormValues {
  enabled: boolean;
  model: string;
  length: GreetingLength;
  instructions: string;
  tones: string[];
  /** Nova chave digitada. Vazio: mantém a atual. */
  apiKey: string;
}

const toForm = (settings: AiSettings): FormValues => ({
  enabled: settings.enabled,
  model: settings.model,
  length: settings.length,
  instructions: settings.instructions,
  tones: settings.tones,
  apiKey: "",
});

/** Só manda o que mudou: o PATCH do backend altera apenas os campos enviados. */
function changesBetween(saved: AiSettings, values: FormValues): AiSettingsChange {
  const change: AiSettingsChange = {};
  if (values.enabled !== saved.enabled) change.enabled = values.enabled;
  if (values.model !== saved.model) change.model = values.model;
  if (values.length !== saved.length) change.length = values.length;
  if (values.instructions.trim() !== saved.instructions) change.instructions = values.instructions;
  if (values.tones.join("\n") !== saved.tones.join("\n")) change.tones = values.tones;
  if (values.apiKey.trim()) change.apiKey = values.apiKey.trim();
  return change;
}

function AiSettingsForm({ initial }: { initial: AiSettings }) {
  const [saved, setSaved] = useState(initial);
  const [values, setValues] = useState(() => toForm(initial));
  const [newTone, setNewTone] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<AiTestResult | null>(null);

  const change = changesBetween(saved, values);
  const dirty = Object.keys(change).length > 0;
  const selectedModel = saved.models.find((model) => model.id === values.model);
  const selectedLength = saved.lengths.find((length) => length.id === values.length);

  /** `{ ...current, [name]: value }` copia o objeto trocando só aquela chave. */
  function update<K extends keyof FormValues>(name: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [name]: value }));
    setNotice("");
  }

  /** Grava e recarrega o formulário com o que o servidor devolveu (fonte da verdade). */
  async function save(body: AiSettingsChange, message: string) {
    setPending(true);
    setError("");
    setNotice("");
    try {
      const next = await updateAiSettings(body);
      setSaved(next);
      setValues(toForm(next));
      setNotice(message);
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (values.tones.length === 0) {
      setError("Mantenha pelo menos um tom.");
      return;
    }
    void save(change, "Configuração salva. Vale a partir do próximo anúncio.");
  }

  function removeKey() {
    if (!window.confirm("Remover a API key salva no painel?")) return;
    void save({ removeApiKey: true }, "Chave do painel removida.");
  }

  function addTone() {
    const tone = newTone.trim();
    if (!tone || values.tones.includes(tone) || values.tones.length >= MAX_TONES) return;
    update("tones", [...values.tones, tone]);
    setNewTone("");
  }

  async function runTest() {
    setTesting(true);
    setTestResult(null);
    try {
      setTestResult(await testAiSettings());
      // O teste também atualiza "último sucesso/erro": recarrega o que o servidor guardou.
      setSaved(await getAiSettings());
    } catch (caught) {
      setTestResult({ ok: false, error: describeError(caught) });
    } finally {
      setTesting(false);
    }
  }

  return (
    <Style.Layout onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <div>
            <h2>Situação</h2>
            <p>Sem IA, ou se ela falhar, o card usa um texto fixo. Os parabéns nunca deixam de sair.</p>
          </div>
          <Style.Status $tone={statusTone(saved)}>{statusLabel(saved)}</Style.Status>
        </CardHeader>

        <Style.Facts>
          <div>
            <dt>API key</dt>
            <dd>
              {KEY_SOURCE_LABEL[saved.key.source]}
              {saved.key.hint && <code>{saved.key.hint}</code>}
            </dd>
          </div>
          <div>
            <dt>Última frase gerada</dt>
            <dd>{formatDate(saved.lastSuccessAt) ?? "Nenhuma ainda"}</dd>
          </div>
          {saved.lastError && (
            <div>
              <dt>Último erro ({formatDate(saved.lastErrorAt)})</dt>
              <dd>
                <ErrorText>{saved.lastError}</ErrorText>
              </dd>
            </div>
          )}
        </Style.Facts>

        <Style.Actions>
          <Button
            type="button"
            $variant="ghost"
            disabled={testing || dirty || saved.key.source === "none"}
            onClick={() => void runTest()}
          >
            {testing ? "Gerando…" : "Testar agora"}
          </Button>
          <Muted>
            {dirty
              ? "Salve as alterações antes de testar."
              : "Gera uma frase de exemplo (aniversário de “Maria Silva”) sem publicar nada."}
          </Muted>
        </Style.Actions>

        {testResult && (
          <Style.TestResult $ok={testResult.ok} role="status">
            {testResult.ok ? (
              <>
                <strong>Exemplo gerado por {modelName(saved, testResult.model)}:</strong>
                <p>{testResult.text}</p>
              </>
            ) : (
              <>
                <strong>Não funcionou:</strong>
                <p>{testResult.error}</p>
              </>
            )}
          </Style.TestResult>
        )}
      </Card>

      <Card>
        <CardHeader>
          <div>
            <h2>Geral</h2>
          </div>
        </CardHeader>
        <Style.Fields>
          <Style.Toggle>
            <input
              type="checkbox"
              checked={values.enabled}
              onChange={(event) => update("enabled", event.target.checked)}
            />
            <span>
              <strong>Escrever os parabéns com IA</strong>
              <small>Desligado, todos os cards usam o texto fixo.</small>
            </span>
          </Style.Toggle>

          <Field>
            Modelo
            <select value={values.model} onChange={(event) => update("model", event.target.value)}>
              {saved.models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
            {selectedModel && <small>{selectedModel.hint}</small>}
          </Field>

          <Field>
            Tamanho da mensagem
            <select value={values.length} onChange={(event) => update("length", event.target.value as GreetingLength)}>
              {saved.lengths.map((length) => (
                <option key={length.id} value={length.id}>
                  {length.label}
                </option>
              ))}
            </select>
            {selectedLength && <small>{selectedLength.hint}</small>}
          </Field>
        </Style.Fields>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <h2>API key da Anthropic</h2>
            <p>
              Crie em platform.claude.com → API keys. A chave do painel tem prioridade sobre a do servidor e é guardada
              cifrada: depois de salva, ninguém consegue vê-la de novo, nem aqui.
            </p>
          </div>
        </CardHeader>

        {saved.key.problem && <ErrorText role="alert">{saved.key.problem}</ErrorText>}

        {saved.canStoreKey ? (
          <Style.Fields>
            <Field>
              {saved.key.source === "panel" ? "Trocar a chave" : "Nova chave"}
              <input
                type="password"
                autoComplete="new-password"
                placeholder="sk-ant-..."
                value={values.apiKey}
                onChange={(event) => update("apiKey", event.target.value)}
              />
              <small>Deixe em branco para manter a chave atual.</small>
            </Field>
            {saved.key.source === "panel" && (
              <div>
                <Button type="button" $variant="danger" disabled={pending} onClick={removeKey}>
                  Remover chave do painel
                </Button>
              </div>
            )}
          </Style.Fields>
        ) : (
          <Muted>
            Para salvar a chave pelo painel, o servidor precisa da variável CREDENTIALS_ENCRYPTION_KEY. Até lá, vale a
            ANTHROPIC_API_KEY do .env.
          </Muted>
        )}
      </Card>

      <Card>
        <CardHeader>
          <div>
            <h2>Estilo das mensagens</h2>
            <p>
              A IA nunca recebe o nome da pessoa. Mesmo com estas orientações, frases com links, @menções ou longas
              demais são descartadas.
            </p>
          </div>
        </CardHeader>
        <Style.Fields>
          <Field>
            Orientações para a IA (opcional)
            <textarea
              rows={4}
              maxLength={MAX_INSTRUCTIONS}
              placeholder="Ex.: Use um tom próximo e leve. Valorize o trabalho em equipe. Evite gírias."
              value={values.instructions}
              onChange={(event) => update("instructions", event.target.value)}
            />
            <small>
              {values.instructions.length}/{MAX_INSTRUCTIONS} caracteres
            </small>
          </Field>

          <div>
            <Style.Label>Tons sorteados a cada frase</Style.Label>
            <Style.Tones>
              {values.tones.map((tone) => (
                <li key={tone}>
                  {tone}
                  <button
                    type="button"
                    aria-label={`Remover o tom ${tone}`}
                    onClick={() =>
                      update(
                        "tones",
                        values.tones.filter((item) => item !== tone),
                      )
                    }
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
                disabled={values.tones.length >= MAX_TONES}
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
              <Button type="button" $variant="ghost" onClick={() => update("tones", saved.defaultTones)}>
                Restaurar padrão
              </Button>
            </Style.AddTone>
            <Muted>Até {MAX_TONES} tons. Um é sorteado para cada anúncio, para os textos variarem.</Muted>
          </div>
        </Style.Fields>
      </Card>

      {error && <ErrorText role="alert">{error}</ErrorText>}

      <Style.SaveBar>
        <Button type="submit" disabled={pending || !dirty}>
          {pending ? "Salvando…" : "Salvar alterações"}
        </Button>
        <Button type="button" $variant="ghost" disabled={pending || !dirty} onClick={() => setValues(toForm(saved))}>
          Descartar
        </Button>
        {notice && <Style.Notice role="status">{notice}</Style.Notice>}
      </Style.SaveBar>
    </Style.Layout>
  );
}

type StatusTone = "ok" | "warn" | "off";

function statusTone(settings: AiSettings): StatusTone {
  if (!settings.enabled) return "off";
  if (settings.key.source === "none") return "warn";
  const failedLast = settings.lastErrorAt && (!settings.lastSuccessAt || settings.lastErrorAt > settings.lastSuccessAt);
  return failedLast ? "warn" : "ok";
}

function statusLabel(settings: AiSettings): string {
  const tone = statusTone(settings);
  if (tone === "off") return "Desligada";
  if (settings.key.source === "none") return "Sem chave";
  return tone === "warn" ? "Com erro" : "Ligada";
}

function modelName(settings: AiSettings, id: string): string {
  return settings.models.find((model) => model.id === id)?.name ?? id;
}

/** "2026-11-09T17:05:00.000Z" → "09/11/2026, 14:05" (no fuso do navegador). */
function formatDate(value: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

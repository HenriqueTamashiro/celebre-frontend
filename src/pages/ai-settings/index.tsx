import { useState, type FormEvent } from "react";
import LoadState from "../../components/load-state";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import {
  getAiSettings,
  testAiSettings,
  updateAiSettings,
  type AiKeySource,
  type AiProvider,
  type AiProviderId,
  type AiSettings,
  type AiSettingsChange,
  type AiTestResult,
} from "../../services/ai-settings";
import { Link } from "react-router-dom";
import { Button, Card, CardHeader, ErrorText, Field, Muted, PageHeader } from "../../styles/ui";
import * as Style from "./styled";

const KEY_SOURCE_LABEL: Record<AiKeySource, string> = {
  panel: "Chave salva no painel",
  env: "Chave do servidor (.env)",
  none: "Nenhuma chave configurada",
};

/** Valor do <option> que libera o campo para digitar um ID de modelo fora das sugestões. */
const CUSTOM_MODEL = "__custom__";

/** Rota /ia. Carrega a configuração e entrega ao formulário. */
export default function AiSettingsPage() {
  const { state, reload } = useApiResource(getAiSettings);

  return (
    <>
      <PageHeader>
        <div>
          <h1>Inteligência artificial</h1>
          <Muted>A conta e o modelo da IA que escreve as mensagens. O estilo de cada mensagem fica em cada celebração.</Muted>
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
  provider: AiProviderId;
  model: string;
  /** true: o admin escolheu "Outro modelo" e digita o ID. */
  customModel: boolean;
  /** Nova chave digitada (do provedor selecionado). Vazio: mantém a atual. */
  apiKey: string;
  /** Só Azure: endpoint do recurso do provedor selecionado. */
  endpoint: string;
}

const isSuggested = (provider: AiProvider | undefined, model: string) =>
  provider?.models.some((option) => option.id === model) ?? false;

const providerById = (settings: AiSettings, id: AiProviderId) =>
  settings.providers.find((provider) => provider.id === id);

const savedEndpoint = (settings: AiSettings, id: AiProviderId) => providerById(settings, id)?.key.endpoint ?? "";

const toForm = (settings: AiSettings): FormValues => ({
  enabled: settings.enabled,
  provider: settings.provider,
  model: settings.model,
  customModel: !isSuggested(providerById(settings, settings.provider), settings.model),
  apiKey: "",
  endpoint: savedEndpoint(settings, settings.provider),
});

/**
 * Só manda o que mudou: o PATCH do backend altera apenas os campos enviados.
 * Com o provedor trocado, a chave digitada vai para o NOVO provedor (o backend usa o
 * `provider` do corpo) e o modelo vai junto, porque o do provedor antigo não serve.
 */
function changesBetween(saved: AiSettings, values: FormValues): AiSettingsChange {
  const change: AiSettingsChange = {};
  const model = values.model.trim();
  if (values.enabled !== saved.enabled) change.enabled = values.enabled;
  if (values.provider !== saved.provider) {
    change.provider = values.provider;
    if (model) change.model = model;
  } else if (model && model !== saved.model) {
    change.model = model;
  }
  if (values.apiKey.trim()) change.apiKey = values.apiKey.trim();
  // Azure: o endpoint vai para o provedor selecionado (o mesmo da chave).
  const endpoint = values.endpoint.trim();
  if (providerById(saved, values.provider)?.endpoint && endpoint && endpoint !== savedEndpoint(saved, values.provider)) {
    change.endpoint = endpoint;
  }
  return change;
}

function AiSettingsForm({ initial }: { initial: AiSettings }) {
  const [saved, setSaved] = useState(initial);
  const [values, setValues] = useState(() => toForm(initial));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<AiTestResult | null>(null);

  const change = changesBetween(saved, values);
  const dirty = Object.keys(change).length > 0;
  const selectedProvider = providerById(saved, values.provider) ?? saved.providers[0];
  const activeProvider = providerById(saved, saved.provider);
  const selectedModel = selectedProvider.models.find((model) => model.id === values.model);
  const registeredKeys = saved.providers.filter((provider) => provider.key.source !== "none");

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
    void save(change, "Configuração salva. Vale a partir do próximo anúncio.");
  }

  /** Trocar de provedor começa pelo modelo padrão dele e descarta a chave digitada. */
  function changeProvider(id: AiProviderId) {
    const provider = providerById(saved, id);
    const model = id === saved.provider ? saved.model : (provider?.models[0]?.id ?? "");
    setValues((current) => ({
      ...current,
      provider: id,
      model,
      customModel: !isSuggested(provider, model),
      apiKey: "",
      endpoint: savedEndpoint(saved, id),
    }));
    setNotice("");
  }

  function changeModel(option: string) {
    if (option === CUSTOM_MODEL) {
      setValues((current) => ({ ...current, customModel: true, model: "" }));
    } else {
      setValues((current) => ({ ...current, customModel: false, model: option }));
    }
    setNotice("");
  }

  function removeKey(provider: AiProvider) {
    if (!window.confirm(`Remover a API key da ${provider.name} salva no painel?`)) return;
    void save({ keyProvider: provider.id, removeApiKey: true }, `Chave da ${provider.name} removida.`);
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
            <dt>Provedor</dt>
            <dd>{activeProvider?.name ?? saved.provider}</dd>
          </div>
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
            Provedor
            <select value={values.provider} onChange={(event) => changeProvider(event.target.value as AiProviderId)}>
              {saved.providers.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.name}
                  {provider.key.source === "none" ? " (sem chave)" : ""}
                </option>
              ))}
            </select>
            <small>Cada provedor tem a própria API key. Trocar de provedor não apaga as chaves dos outros.</small>
          </Field>

          <Field>
            {selectedProvider.endpoint ? "Implantação (deployment)" : "Modelo"}
            <select
              value={values.customModel ? CUSTOM_MODEL : values.model}
              onChange={(event) => changeModel(event.target.value)}
            >
              {selectedProvider.models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
              <option value={CUSTOM_MODEL}>
                {selectedProvider.endpoint ? "Outra implantação (digitar o nome)…" : "Outro modelo (digitar o ID)…"}
              </option>
            </select>
            {selectedModel && !values.customModel && <small>{selectedModel.hint}</small>}
          </Field>

          {values.customModel && (
            <Field>
              {selectedProvider.endpoint ? "Nome da implantação" : "ID do modelo"}
              <input
                value={values.model}
                placeholder={selectedProvider.models[0]?.id}
                onChange={(event) => update("model", event.target.value)}
              />
              <small>Exatamente como aparece na documentação do provedor. Depois de salvar, use “Testar agora”.</small>
            </Field>
          )}

        </Style.Fields>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <h2>API key da {selectedProvider.name}</h2>
            <p>
              Crie em{" "}
              <a href={selectedProvider.keyUrl} target="_blank" rel="noreferrer">
                {selectedProvider.keyUrl.replace(/^https:\/\//, "")}
              </a>
              . A chave do painel tem prioridade sobre a do servidor e é guardada cifrada: depois de salva, ninguém
              consegue vê-la de novo, nem aqui.
            </p>
          </div>
        </CardHeader>

        {selectedProvider.key.problem && <ErrorText role="alert">{selectedProvider.key.problem}</ErrorText>}

        {saved.canStoreKey ? (
          <Style.Fields>
            {selectedProvider.endpoint && (
              <Field>
                Endpoint do recurso
                <input
                  type="url"
                  placeholder={selectedProvider.endpoint.placeholder}
                  value={values.endpoint}
                  onChange={(event) => update("endpoint", event.target.value)}
                />
                <small>{selectedProvider.endpoint.hint}</small>
              </Field>
            )}
            <Field>
              {selectedProvider.key.source === "panel" ? "Trocar a chave" : "Nova chave"}
              <input
                type="password"
                autoComplete="new-password"
                placeholder={selectedProvider.keyPlaceholder}
                value={values.apiKey}
                onChange={(event) => update("apiKey", event.target.value)}
              />
              <small>
                {selectedProvider.key.source === "none"
                  ? "Obrigatória para usar este provedor."
                  : `Deixe em branco para manter a chave atual (${KEY_SOURCE_LABEL[selectedProvider.key.source].toLowerCase()}).`}
              </small>
            </Field>
          </Style.Fields>
        ) : (
          <Muted>
            Para salvar a chave pelo painel, o servidor precisa da variável CREDENTIALS_ENCRYPTION_KEY. Até lá, vale a{" "}
            {selectedProvider.envVar} do .env
            {selectedProvider.endpoint && <> (com a {selectedProvider.endpoint.envVar})</>}.
          </Muted>
        )}

        {registeredKeys.length > 0 && (
          <Style.Facts>
            {registeredKeys.map((provider) => (
              <div key={provider.id}>
                <dt>
                  {provider.name}
                  {provider.id === saved.provider && " · em uso"}
                </dt>
                <dd>
                  {KEY_SOURCE_LABEL[provider.key.source]}
                  {provider.key.hint && <code>{provider.key.hint}</code>}
                  {provider.key.endpoint && <code>{provider.key.endpoint}</code>}
                  {provider.key.source === "panel" && (
                    <Button
                      type="button"
                      $variant="danger"
                      disabled={pending}
                      onClick={() => removeKey(provider)}
                    >
                      Remover
                    </Button>
                  )}
                </dd>
              </div>
            ))}
          </Style.Facts>
        )}
      </Card>

      <Card>
        <CardHeader>
          <div>
            <h2>Estilo das mensagens</h2>
            <p>
              O tamanho, as orientações e os tons agora são escolhidos em cada celebração e em cada anúncio. Assim, o
              aniversário pode ser divertido e longo, e o tempo de casa, curto e formal.
            </p>
          </div>
        </CardHeader>
        <Style.Actions>
          <Button as={Link} to="/celebracoes" $variant="ghost">
            Ajustar nas Celebrações
          </Button>
          <Button as={Link} to="/anuncios" $variant="ghost">
            Ajustar nos Anúncios
          </Button>
        </Style.Actions>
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
  const name = settings.models.find((model) => model.id === id)?.name ?? id;
  const provider = providerById(settings, settings.provider)?.name;
  return provider ? `${name} (${provider})` : name;
}

/** "2026-11-09T17:05:00.000Z" → "09/11/2026, 14:05" (no fuso do navegador). */
function formatDate(value: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

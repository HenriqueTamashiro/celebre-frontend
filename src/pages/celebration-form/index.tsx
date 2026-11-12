import { useCallback, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadState from "../../components/load-state";
import PersonPicker from "../../components/person-picker";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import {
  createCelebration,
  getCelebration,
  updateCelebration,
  type CelebrationType,
} from "../../services/celebrations";
import type { DirectoryUser } from "../../services/directory";
import { microsoftLoginEnabled } from "../../services/microsoft";
import { Button, Card, ErrorText, Field, Muted, PageHeader } from "../../styles/ui";
import { defaultHeadline, TYPE_INFO, YEARS_PLACEHOLDER } from "../../utils/celebration-format";
import { EMPTY_FORM, FIELDS_BY_TYPE, fromCelebration, toInput, type FormValues } from "./handler";
import * as Style from "./styled";

/**
 * Rotas: /datas/nova (criar) e /datas/:id (editar).
 * Em "/datas/:id", o ":" declara um segmento variável; `useParams()` devolve { id: "3f2a..." }.
 */
export default function CelebrationFormPage() {
  const { id } = useParams<{ id: string }>();
  return id ? <EditCelebration id={id} /> : <CelebrationForm initialValues={EMPTY_FORM} />;
}

function EditCelebration({ id }: { id: string }) {
  // useCallback mantém a mesma função enquanto o id não mudar (o hook depende disso).
  const load = useCallback((signal: AbortSignal) => getCelebration(id, signal), [id]);
  const { state, reload } = useApiResource(load);

  return (
    <LoadState state={state} onRetry={reload}>
      {(celebration) => <CelebrationForm id={id} initialValues={fromCelebration(celebration)} />}
    </LoadState>
  );
}

function CelebrationForm({ id, initialValues }: { id?: string; initialValues: FormValues }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const fields = FIELDS_BY_TYPE[values.type];

  /**
   * O que o campo "Frase principal" mostra:
   * - personalizada: o texto do admin;
   * - automática: o texto padrão, recalculado a cada tecla (muda junto com o nome, o tipo...).
   */
  const headlineShown = values.headlineCustom
    ? values.headline
    : defaultHeadline(
        values.type,
        fields.person ? values.personName : values.title,
        fields.year !== "hidden" && values.year.trim() !== "",
      );

  /** Descarta a frase do admin: o campo volta a mostrar o padrão, e ao salvar vai "" (= automático). */
  function resetHeadline() {
    setValues((current) => ({ ...current, headline: "", headlineCustom: false }));
  }

  /** Atualiza um campo: `{ ...current, [name]: value }` copia o objeto trocando só aquela chave. */
  function update<K extends keyof FormValues>(name: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  /** A pessoa escolhida preenche o nome e o ID usado na @menção. */
  function selectPerson(person: DirectoryUser) {
    setValues((current) => ({
      ...current,
      personName: person.name,
      personAadObjectId: person.id,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const input = toInput(values);
      await (id ? updateCelebration(id, input) : createCelebration(input));
      navigate("/datas");
    } catch (caught) {
      setError(describeError(caught));
      setPending(false);
    }
  }

  return (
    <>
      <PageHeader>
        <div>
          <h1>{id ? "Editar celebração" : "Nova celebração"}</h1>
          <Muted>No dia, o Celebre publica os parabéns nos canais configurados.</Muted>
        </div>
      </PageHeader>

      <Card>
        <Style.Form onSubmit={handleSubmit}>
          <Field>
            Tipo
            <select value={values.type} onChange={(event) => update("type", event.target.value as CelebrationType)}>
              {Object.entries(TYPE_INFO).map(([type, info]) => (
                <option key={type} value={type}>
                  {info.emoji} {info.label}
                </option>
              ))}
            </select>
          </Field>

          {fields.person && (
            <>
              {microsoftLoginEnabled && (
                <PersonPicker
                  label="Escolha a pessoa na organização"
                  onSelect={selectPerson}
                  selectedId={values.personAadObjectId}
                />
              )}
              <Field>
                Nome da pessoa
                <input
                  required
                  maxLength={150}
                  value={values.personName}
                  onChange={(event) => update("personName", event.target.value)}
                />
              </Field>
              <Field>
                ID da pessoa no Teams (opcional)
                <input
                  maxLength={64}
                  placeholder="AAD Object ID, ex.: 6f1e2a…"
                  value={values.personAadObjectId}
                  onChange={(event) => update("personAadObjectId", event.target.value)}
                />
                <small>Com o ID, o card @menciona a pessoa e ela recebe notificação.</small>
              </Field>
            </>
          )}

          {fields.title && (
            <Field>
              Título
              <input
                required
                maxLength={150}
                placeholder="Ex.: Fundação da empresa"
                value={values.title}
                onChange={(event) => update("title", event.target.value)}
              />
            </Field>
          )}

          <Style.DateRow>
            <Field>
              Dia
              <input
                type="number"
                required
                min={1}
                max={31}
                value={values.day}
                onChange={(event) => update("day", event.target.value)}
              />
            </Field>
            <Field>
              Mês
              <input
                type="number"
                required
                min={1}
                max={12}
                value={values.month}
                onChange={(event) => update("month", event.target.value)}
              />
            </Field>
            {fields.year !== "hidden" && (
              <Field>
                {fields.year === "required" ? "Ano de admissão" : "Ano (opcional)"}
                <input
                  type="number"
                  required={fields.year === "required"}
                  min={1900}
                  max={9999}
                  value={values.year}
                  onChange={(event) => update("year", event.target.value)}
                />
              </Field>
            )}
          </Style.DateRow>
          {fields.year === "optional" && <Muted>Com o ano, o card diz “Hoje celebramos 16 anos de…”.</Muted>}
          {fields.year === "hidden" && <Muted>O ano de nascimento não é pedido: a idade nunca é exibida.</Muted>}

          <Field>
            Frase principal do card
            <textarea
              rows={3}
              maxLength={300}
              value={headlineShown}
              onChange={(event) =>
                setValues((current) => ({ ...current, headline: event.target.value, headlineCustom: true }))
              }
            />
            {values.headlineCustom ? (
              <small>
                ✏️ <strong>Personalizada:</strong> o card publica exatamente este texto, sem IA. Escreva{" "}
                <code>{YEARS_PLACEHOLDER}</code> para os anos se atualizarem sozinhos; o nome da pessoa vira @menção.{" "}
                <Style.LinkButton type="button" onClick={resetHeadline}>
                  Voltar ao automático
                </Style.LinkButton>
              </small>
            ) : (
              <small>
                ✨ <strong>Automática:</strong> no dia, a IA escreve uma frase nova (este é o texto padrão, usado se a
                IA falhar). Edite o texto para fixar a sua frase.
              </small>
            )}
          </Field>

          <Field>
            Mensagem no quadro 💬 (opcional)
            <textarea
              rows={3}
              maxLength={500}
              value={values.message}
              onChange={(event) => update("message", event.target.value)}
            />
            <small>Texto extra que aparece em destaque abaixo da frase principal.</small>
          </Field>

          {error && <ErrorText role="alert">{error}</ErrorText>}

          <Style.Actions>
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando…" : "Salvar"}
            </Button>
            <Button as={Link} to="/datas" $variant="ghost">
              Cancelar
            </Button>
          </Style.Actions>
        </Style.Form>
      </Card>
    </>
  );
}

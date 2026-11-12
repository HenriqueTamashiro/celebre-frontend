import { useEffect, useState } from "react";
import { describeError } from "../../hooks/useApiResource";
import { MicrosoftSessionError, searchPeople, type DirectoryUser } from "../../services/directory";
import { ErrorText, Field, Muted } from "../../styles/ui";
import * as Style from "./styled";

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DELAY_MS = 300;

/**
 * Busca pessoas da organização enquanto o admin digita.
 * O atraso evita uma chamada à Microsoft por tecla; o AbortController descarta buscas antigas.
 */
export default function PersonPicker({
  label,
  onSelect,
}: {
  label: string;
  onSelect: (person: DirectoryUser) => void;
}) {
  const [term, setTerm] = useState("");
  const [people, setPeople] = useState<DirectoryUser[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const search = term.trim();
    if (search.length < MIN_SEARCH_LENGTH) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchPeople(search, controller.signal)
        .then((found) => {
          setPeople(found);
          setError("");
        })
        .catch((caught: unknown) => {
          if (controller.signal.aborted) return;
          setPeople(null);
          setError(caught instanceof MicrosoftSessionError ? caught.message : describeError(caught));
        });
    }, SEARCH_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  function changeTerm(value: string) {
    setTerm(value);
    if (value.trim().length < MIN_SEARCH_LENGTH) {
      setPeople(null);
      setError("");
    }
  }

  function select(person: DirectoryUser) {
    onSelect(person);
    setTerm("");
    setPeople(null);
  }

  return (
    <Style.Container>
      <Field>
        {label}
        <input
          type="search"
          autoComplete="off"
          placeholder="Digite o nome ou o e-mail"
          value={term}
          onChange={(event) => changeTerm(event.target.value)}
        />
      </Field>

      {error && <ErrorText role="alert">{error}</ErrorText>}
      {people?.length === 0 && <Muted>Ninguém encontrado.</Muted>}
      {people && people.length > 0 && (
        <Style.Results>
          {people.map((person) => (
            <li key={person.id}>
              <button type="button" onClick={() => select(person)}>
                <strong>{person.name}</strong>
                <span>{person.email}</span>
              </button>
            </li>
          ))}
        </Style.Results>
      )}
    </Style.Container>
  );
}

import { useEffect, useRef, useState } from "react";
import { loadPhoto } from "../../services/directory-photos";
import { describeError } from "../../hooks/useApiResource";
import { MicrosoftSessionError, searchPeople, type DirectoryUser } from "../../services/directory";
import { ErrorText, Field, Muted } from "../../styles/ui";
import { initials } from "../../utils/celebration-format";
import * as Style from "./styled";

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DELAY_MS = 300;

/**
 * Busca uma pessoa da organização (no Azure / Entra ID de quem está logado) para escolher.
 * Nada é carregado ao abrir: a Microsoft só é consultada quando o admin digita.
 *
 *   digita "mar"      → espera 300 ms → GET /directory/users?search=mar → até 10 pessoas
 *   clica numa pessoa → onSelect({ id, name, email })
 */
export default function PersonPicker({
  label,
  onSelect,
  selectedId,
}: {
  label: string;
  onSelect: (person: DirectoryUser) => void;
  /** AAD Object ID já escolhido: a linha aparece destacada. */
  selectedId?: string;
}) {
  const [term, setTerm] = useState("");
  /** A última resposta, com o termo a que ela responde. */
  const [result, setResult] = useState<{ search: string; people: DirectoryUser[]; error: string } | null>(null);

  const search = term.trim();
  const ready = search.length >= MIN_SEARCH_LENGTH;
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchPeople(search, controller.signal)
        .then((people) => setResult({ search, people, error: "" }))
        .catch((caught: unknown) => {
          if (controller.signal.aborted) return;
          const error = caught instanceof MicrosoftSessionError ? caught.message : describeError(caught);
          setResult({ search, people: [], error });
        });
    }, SEARCH_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search, ready]);

  // Resposta de um termo antigo não vale: enquanto a nova não chega, mostra "Buscando…".
  const current = ready && result?.search === search ? result : null;
  const found = current && !current.error ? current.people : null;
  const error = current?.error ?? "";

  return (
    <Style.Container>
      <Field>
        {label}
        <input
          type="search"
          autoComplete="off"
          placeholder="Digite o nome ou e-mail (mínimo 2 letras)"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
        />
      </Field>

      {error && <ErrorText role="alert">{error}</ErrorText>}
      {ready && !found && !error && <Muted>Buscando na Microsoft…</Muted>}

      {found && (
        <>
          <Style.Count>
            {found.length === 0
              ? "Ninguém encontrado."
              : `${found.length} ${found.length === 1 ? "pessoa" : "pessoas"}`}
          </Style.Count>
          {found.length > 0 && (
            <Style.Results role="listbox" aria-label={label}>
              {found.map((person) => {
                const selected = person.id === selectedId;
                return (
                  <li key={person.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      data-selected={selected}
                      onClick={() => onSelect(person)}
                    >
                      <PersonAvatar person={person} />
                      <Style.Info>
                        <strong>{person.name}</strong>
                        <small>{person.email}</small>
                      </Style.Info>
                      {selected && <Style.Check aria-hidden>✓</Style.Check>}
                    </button>
                  </li>
                );
              })}
            </Style.Results>
          )}
        </>
      )}
    </Style.Container>
  );
}

/**
 * Iniciais até a foto chegar (ou para sempre, se a pessoa não tiver foto).
 *
 * IntersectionObserver avisa quando o avatar entra na área visível da lista: só então a
 * foto é pedida. Numa lista de 500 pessoas, abrir o formulário busca só as ~8 da tela.
 */
function PersonAvatar({ person }: { person: DirectoryUser }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let active = true; // a linha pode sumir (filtro) antes de a foto chegar
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect(); // basta uma vez
      void loadPhoto(person.id).then((url) => {
        if (active) setPhoto(url);
      });
    });
    observer.observe(element);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [person.id]);

  return (
    <Style.Avatar ref={ref} aria-hidden>
      {photo ? <img src={photo} alt="" /> : initials(person.name)}
    </Style.Avatar>
  );
}

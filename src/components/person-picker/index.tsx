import { useEffect, useMemo, useRef, useState } from "react";
import { loadPhoto } from "../../services/directory-photos";
import { describeError } from "../../hooks/useApiResource";
import {
  listPeople,
  MicrosoftSessionError,
  searchPeople,
  type DirectoryPeople,
  type DirectoryUser,
} from "../../services/directory";
import { ErrorText, Field, Muted } from "../../styles/ui";
import { initials } from "../../utils/celebration-format";
import * as Style from "./styled";

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DELAY_MS = 300;

/** "José Ávila" → "jose avila": o filtro ignora acentos e maiúsculas. */
const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * Lista as pessoas da organização (do Azure / Entra ID de quem está logado) para escolher.
 *
 *   abre o formulário → GET /directory/people → lista em ordem alfabética
 *   digita "mar"      → filtra a lista no navegador (sem nova chamada)
 *   clica numa pessoa → onSelect({ id, name, email })
 *
 * Organização com mais de 999 pessoas (`truncated`): a lista mostra só o começo, e o
 * campo passa a buscar no servidor (GET /directory/users?search=).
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
  const [directory, setDirectory] = useState<DirectoryPeople | null>(null);
  const [term, setTerm] = useState("");
  const [searched, setSearched] = useState<DirectoryUser[] | null>(null);
  const [error, setError] = useState("");

  // 1) Carrega a lista uma vez, quando o componente aparece.
  useEffect(() => {
    const controller = new AbortController();
    listPeople(controller.signal)
      .then(setDirectory)
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(caught instanceof MicrosoftSessionError ? caught.message : describeError(caught));
      });
    return () => controller.abort();
  }, []);

  // 2) Só para organizações grandes: busca no servidor o que não coube na lista.
  const search = term.trim();
  const useServerSearch = directory?.truncated === true && search.length >= MIN_SEARCH_LENGTH;
  useEffect(() => {
    if (!useServerSearch) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchPeople(search, controller.signal)
        .then(setSearched)
        .catch((caught: unknown) => {
          if (!controller.signal.aborted) setError(describeError(caught));
        });
    }, SEARCH_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search, useServerSearch]);

  // 3) O que aparece: o resultado do servidor, ou a lista filtrada pelo texto digitado.
  const shown = useMemo(() => {
    if (useServerSearch) return searched ?? [];
    if (!directory) return [];
    const wanted = normalize(search);
    return wanted
      ? directory.people.filter((person) => normalize(`${person.name} ${person.email}`).includes(wanted))
      : directory.people;
  }, [directory, search, searched, useServerSearch]);

  return (
    <Style.Container>
      <Field>
        {label}
        <input
          type="search"
          autoComplete="off"
          placeholder="Filtrar por nome ou e-mail"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          disabled={!directory}
        />
      </Field>

      {error && <ErrorText role="alert">{error}</ErrorText>}
      {!directory && !error && <Muted>Carregando pessoas da organização…</Muted>}

      {directory && (
        <>
          <Style.Count>
            {shown.length === 0
              ? "Ninguém encontrado."
              : `${shown.length} ${shown.length === 1 ? "pessoa" : "pessoas"}`}
            {directory.truncated && !useServerSearch && " · organização grande: digite para buscar as demais"}
          </Style.Count>
          {shown.length > 0 && (
            <Style.Results role="listbox" aria-label={label}>
              {shown.map((person) => {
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

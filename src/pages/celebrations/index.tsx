import { useState } from "react";
import { Link } from "react-router-dom";
import CelebrationItem from "../../components/celebration-item";
import LoadState from "../../components/load-state";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import {
  deleteCelebration,
  listCelebrations,
  type Celebration,
  type CelebrationType,
} from "../../services/celebrations";
import { Button, Card, ErrorText, Field, Muted, PageHeader } from "../../styles/ui";
import { displayName, TYPE_INFO } from "../../utils/celebration-format";
import * as Style from "./styled";

type TypeFilter = CelebrationType | "ALL";

export default function Celebrations() {
  const { state, reload } = useApiResource(listCelebrations);

  return (
    <>
      <PageHeader>
        <div>
          <h1>Celebrações</h1>
          <Muted>Tudo o que está cadastrado, na ordem do calendário.</Muted>
        </div>
        <Style.HeaderActions>
          <Button as={Link} to="/datas/importar" $variant="ghost">
            Importar planilha
          </Button>
          <Button as={Link} to="/datas/nova">
            + Nova celebração
          </Button>
        </Style.HeaderActions>
      </PageHeader>

      <LoadState state={state} onRetry={reload}>
        {(celebrations) => <CelebrationList celebrations={celebrations} onChanged={reload} />}
      </LoadState>
    </>
  );
}

function CelebrationList({
  celebrations,
  onChanged,
}: {
  celebrations: Celebration[];
  onChanged: () => void;
}) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const currentYear = new Date().getFullYear();

  // Filtro calculado a cada render a partir do estado — não precisa de outro useState.
  const term = search.trim().toLowerCase();
  const visible = celebrations.filter(
    (celebration) =>
      (typeFilter === "ALL" || celebration.type === typeFilter) &&
      displayName(celebration).toLowerCase().includes(term),
  );

  async function remove(celebration: Celebration) {
    if (!window.confirm(`Remover "${displayName(celebration)}"?`)) return;
    setDeletingId(celebration.id);
    setError("");
    try {
      await deleteCelebration(celebration.id);
      onChanged();
    } catch (caught) {
      setError(describeError(caught));
      setDeletingId(null);
    }
  }

  return (
    <Card>
      <Style.Filters>
        <Field>
          Tipo
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as TypeFilter)}
          >
            <option value="ALL">Todos</option>
            {/* Object.entries(TYPE_INFO) = [["BIRTHDAY", {emoji, label}], ...] */}
            {Object.entries(TYPE_INFO).map(([type, info]) => (
              <option key={type} value={type}>
                {info.emoji} {info.label}
              </option>
            ))}
          </select>
        </Field>
        <Field>
          Buscar
          <input
            type="search"
            placeholder="Nome ou título"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </Field>
      </Style.Filters>

      {error && <ErrorText role="alert">{error}</ErrorText>}

      {visible.length === 0 ? (
        <Muted>{celebrations.length === 0 ? "Nenhuma celebração cadastrada ainda." : "Nada encontrado."}</Muted>
      ) : (
        <Style.List>
          {visible.map((celebration) => (
            <CelebrationItem
              key={celebration.id}
              celebration={celebration}
              onYear={currentYear}
              aside={
                <>
                  <Button as={Link} to={`/datas/${celebration.id}`} $variant="ghost">
                    Editar
                  </Button>
                  <Button
                    $variant="danger"
                    disabled={deletingId === celebration.id}
                    onClick={() => void remove(celebration)}
                  >
                    {deletingId === celebration.id ? "Removendo…" : "Remover"}
                  </Button>
                </>
              }
            />
          ))}
        </Style.List>
      )}
    </Card>
  );
}

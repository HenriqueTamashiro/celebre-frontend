import { useState } from "react";
import { Link } from "react-router-dom";
import LoadState from "../../components/load-state";
import { TrashIcon } from "../../components/icons";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import {
  createEmployee,
  deleteEmployee,
  getEmployeeTable,
  updateEmployee,
  type Employee,
  type EmployeeInput,
  type EmployeeTable,
} from "../../services/employees";
import { Button, ErrorText, Muted, PageHeader } from "../../styles/ui";
import { formatPersonName } from "../../utils/format";
import { DateCell, TextCell } from "./cells";
import FieldsBar from "./fields-bar";
import * as Style from "./styled";
import SyncPanel from "./sync-panel";
import BackupsPanel from "./backups-panel";

/**
 * Funcionários: a base das celebrações. Cada linha é uma pessoa; as datas dela (nascimento,
 * admissão, campos de data extras) decidem quando cada celebração acontece.
 *
 * Tudo se edita na própria tabela: ao sair do campo, só aquele valor é salvo (PATCH).
 */
export default function Employees() {
  const { state, reload } = useApiResource(getEmployeeTable);

  return (
    <LoadState state={state} onRetry={reload}>
      {(table) => <EmployeesView initial={table} onReload={reload} />}
    </LoadState>
  );
}

function EmployeesView({ initial, onReload }: { initial: EmployeeTable; onReload: () => void }) {
  const [fields, setFields] = useState(initial.fields);
  const [employees, setEmployees] = useState(initial.employees);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [showSync, setShowSync] = useState(false);
  const [showBackups, setShowBackups] = useState(false);
  const [error, setError] = useState("");
  /** Muda quando um salvamento falha: recria as células e elas voltam ao valor salvo. */
  const [version, setVersion] = useState(0);

  const term = normalize(search.trim());
  const visible = employees.filter((employee) =>
    normalize([employee.name, employee.jobTitle ?? "", ...Object.values(employee.customFields)].join(" ")).includes(term),
  );

  async function save(employee: Employee, input: EmployeeInput) {
    setError("");
    try {
      const saved = await updateEmployee(employee.id, input);
      setEmployees((list) => list.map((item) => (item.id === saved.id ? saved : item)));
    } catch (caught) {
      setError(`${employee.name}: ${describeError(caught)}`);
      setVersion((value) => value + 1);
    }
  }

  async function create(name: string) {
    setCreating(false);
    if (!name.trim()) return;
    setError("");
    try {
      const created = await createEmployee({ name });
      setEmployees((list) => [created, ...list]);
    } catch (caught) {
      setError(describeError(caught));
    }
  }

  async function remove(employee: Employee) {
    const fromMicrosoft = employee.aadObjectId
      ? "\n\nEssa pessoa veio da Microsoft: a sincronização não vai trazê-la de volta."
      : "";
    if (!window.confirm(`Remover ${employee.name}? As celebrações dela deixam de ser publicadas.${fromMicrosoft}`)) {
      return;
    }
    setError("");
    try {
      await deleteEmployee(employee.id);
      setEmployees((list) => list.filter((item) => item.id !== employee.id));
    } catch (caught) {
      setError(describeError(caught));
    }
  }

  return (
    <>
      <PageHeader>
        <div>
          <h1>Funcionários</h1>
          <Muted>As datas de cada pessoa. As celebrações usam estas colunas para saber quando postar.</Muted>
        </div>
        <Style.HeaderActions>
          <Button type="button" $variant="ghost" onClick={() => setShowSync((value) => !value)}>
            Sincronizar com a Microsoft
          </Button>
          <Button type="button" $variant="ghost" onClick={() => setShowBackups((value) => !value)}>
            Backups
          </Button>
          <Button as={Link} to="/funcionarios/importar" $variant="ghost">
            Importar planilha
          </Button>
          <Button type="button" onClick={() => setCreating(true)}>
            + Novo funcionário
          </Button>
        </Style.HeaderActions>
      </PageHeader>

      <Style.Stack>
        {showSync && <SyncPanel onSynced={onReload} />}
        {showBackups && <BackupsPanel onRestored={onReload} />}

        <FieldsBar fields={fields} onChange={setFields} />

        <Style.Search>
          <input
            type="search"
            placeholder="Buscar"
            aria-label="Buscar funcionário"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Muted>
            {employees.length} funcionário(s)
            {term && ` · ${visible.length} encontrado(s)`}
          </Muted>
        </Style.Search>

        {error && <ErrorText role="alert">{error}</ErrorText>}

        <Style.TableCard>
          <Style.Table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>🎂 Data de Nascimento</th>
                <th>🏅 Admissão</th>
                <th>Cargo</th>
                {fields.map((field) => (
                  <th key={field.id}>
                    {field.type === "DATE" && "📅 "}
                    {field.name}
                  </th>
                ))}
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {creating && (
                <tr>
                  <td>
                    <TextCell
                      value=""
                      placeholder="Nome do funcionário"
                      autoFocus
                      format={formatPersonName}
                      onSave={(name) => void create(name)}
                    />
                  </td>
                  <td colSpan={fields.length + 4}>
                    <Muted>Digite o nome e tecle Enter; depois, preencha as datas.</Muted>
                  </td>
                </tr>
              )}
              {visible.map((employee) => (
                <tr key={`${employee.id}|${version}`}>
                  <td>
                    <Style.NameCell>
                      <TextCell
                        value={employee.name}
                        required
                        format={formatPersonName}
                        onSave={(name) => void save(employee, { name })}
                        aria-label="Nome"
                      />
                      {employee.aadObjectId && (
                        <Style.LinkedBadge title="Vinculado à Microsoft: será @mencionado no Teams">@</Style.LinkedBadge>
                      )}
                    </Style.NameCell>
                  </td>
                  <td>
                    <DateCell
                      value={employee.birthDate}
                      placeholder="dd/mm/aaaa"
                      onSave={(birthDate) => void save(employee, { birthDate })}
                      aria-label="Data de Nascimento"
                    />
                  </td>
                  <td>
                    <DateCell
                      value={employee.hireDate}
                      requireYear
                      onSave={(hireDate) => void save(employee, { hireDate })}
                      aria-label="Admissão"
                    />
                  </td>
                  <td>
                    <TextCell
                      value={employee.jobTitle ?? ""}
                      onSave={(jobTitle) => void save(employee, { jobTitle })}
                      aria-label="Cargo"
                    />
                  </td>
                  {fields.map((field) => (
                    <td key={field.id}>
                      {field.type === "DATE" ? (
                        <DateCell
                          value={employee.customFields[field.id] ?? null}
                          onSave={(value) => void save(employee, { customFields: { [field.id]: value } })}
                          aria-label={field.name}
                        />
                      ) : (
                        <TextCell
                          value={employee.customFields[field.id] ?? ""}
                          onSave={(value) => void save(employee, { customFields: { [field.id]: value } })}
                          aria-label={field.name}
                        />
                      )}
                    </td>
                  ))}
                  <td>
                    <Style.IconButton
                      type="button"
                      onClick={() => void remove(employee)}
                      aria-label={`Remover ${employee.name}`}
                      title="Remover"
                    >
                      <TrashIcon />
                    </Style.IconButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </Style.Table>
          {employees.length === 0 && !creating && (
            <Style.Empty>
              Nenhum funcionário ainda. Use <strong>Sincronizar com a Microsoft</strong>, importe uma planilha ou
              cadastre o primeiro.
            </Style.Empty>
          )}
        </Style.TableCard>
      </Style.Stack>
    </>
  );
}

/** "José Ávila" → "jose avila": a busca ignora acentos e maiúsculas. */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

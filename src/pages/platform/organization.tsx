import { useCallback, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useLayout } from "../../components/app-layout/context";
import LoadState from "../../components/load-state";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import {
  createPlatformUser,
  deleteOrganization,
  getOrganization,
  STATUS_LABEL,
  updateOrganization,
  type OrganizationDetails,
  type OrganizationStatus,
} from "../../services/platform";
import { Button, Card, CardHeader, ErrorText, Field, Muted, PageHeader } from "../../styles/ui";
import * as Style from "./styled";
import UsersTable from "./users-table";

/**
 * /plataforma/empresas/:id — painel de uma empresa: números, dados, usuários e exclusão.
 * O ":" em "/plataforma/empresas/:id" declara o segmento variável; useParams() devolve { id }.
 */
export default function PlatformOrganization() {
  const { id = "" } = useParams<{ id: string }>();
  // useCallback: a função só muda quando o id muda (o useApiResource depende disso).
  const load = useCallback((signal: AbortSignal) => getOrganization(id, signal), [id]);
  const { state, reload } = useApiResource(load);

  return (
    <>
      <Style.BackLink>
        <Link to="/plataforma/empresas">← Empresas</Link>
      </Style.BackLink>
      <LoadState state={state} onRetry={reload}>
        {(organization) => <OrganizationPanel organization={organization} onChanged={reload} />}
      </LoadState>
    </>
  );
}

function OrganizationPanel({ organization, onChanged }: { organization: OrganizationDetails; onChanged: () => void }) {
  const { profile } = useLayout();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function remove() {
    const typed = window.prompt(
      `Isto apaga "${organization.name}" e TUDO dela: ${organization.users} usuários, ` +
        `${organization.celebrations} datas e ${organization.channels} canais. Não tem volta.\n\n` +
        "Digite o nome da empresa para confirmar:",
    );
    if (typed === null) return; // Cancelar
    try {
      await deleteOrganization(organization.id, typed);
      navigate("/plataforma/empresas", { replace: true });
    } catch (caught) {
      setError(describeError(caught));
    }
  }

  return (
    <>
      <PageHeader>
        <div>
          <h1>{organization.name}</h1>
          <Muted>Tenant: {organization.tenantId ?? "não vinculado"}</Muted>
        </div>
      </PageHeader>

      <Style.Stack>
        <Style.Metrics>
          <Style.Metric>
            <span>Usuários</span>
            <strong>{organization.users}</strong>
          </Style.Metric>
          <Style.Metric>
            <span>Datas cadastradas</span>
            <strong>{organization.celebrations}</strong>
          </Style.Metric>
          <Style.Metric>
            <span>Canais do Teams</span>
            <strong>{organization.channels}</strong>
          </Style.Metric>
          <Style.Metric>
            <span>Status</span>
            <strong>{STATUS_LABEL[organization.status]}</strong>
          </Style.Metric>
        </Style.Metrics>

        <OrganizationForm organization={organization} onSaved={onChanged} />

        <Card>
          <CardHeader>
            <div>
              <h2>Usuários da empresa</h2>
              <p>Quem pode entrar no painel desta empresa. O login é sempre pela conta Microsoft da empresa.</p>
            </div>
          </CardHeader>
          <Style.Stack>
            <NewUserForm organizationId={organization.id} onCreated={onChanged} />
            <UsersTable
              users={organization.people}
              currentUserId={profile?.id}
              currentOrganizationId={organization.isCurrent ? organization.id : undefined}
              onChanged={onChanged}
            />
          </Style.Stack>
        </Card>

        {error && <ErrorText role="alert">{error}</ErrorText>}
        {!organization.isCurrent && (
          <Style.DangerZone>
            <div>
              <strong>Excluir empresa</strong>
              <p>Apaga a empresa, os usuários, as datas, os canais e a configuração de IA dela.</p>
            </div>
            <Button $variant="danger" onClick={() => void remove()}>
              Excluir empresa
            </Button>
          </Style.DangerZone>
        )}
      </Style.Stack>
    </>
  );
}

/** Nome, tenant e status. Suspensa: ninguém da empresa entra e o bot para de anunciar. */
function OrganizationForm({ organization, onSaved }: { organization: OrganizationDetails; onSaved: () => void }) {
  const [name, setName] = useState(organization.name);
  const [tenantId, setTenantId] = useState(organization.tenantId ?? "");
  const [status, setStatus] = useState<OrganizationStatus>(organization.status);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setSaved(false);
    try {
      await updateOrganization(organization.id, { name, tenantId, status });
      setSaved(true);
      onSaved();
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <h2>Dados da empresa</h2>
          <p>Trocar o tenant muda quem consegue entrar: o login compara o tenant do token com este.</p>
        </div>
      </CardHeader>
      <Style.Form onSubmit={submit}>
        <Style.FormGrid>
          <Field>
            Nome
            <input required maxLength={150} value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Field>
            ID do locatário (tenant)
            <input required value={tenantId} onChange={(event) => setTenantId(event.target.value)} />
          </Field>
          <Field>
            Status
            <select
              value={status}
              disabled={organization.isCurrent}
              onChange={(event) => setStatus(event.target.value as OrganizationStatus)}
            >
              <option value="ACTIVE">Ativa</option>
              <option value="SUSPENDED">Suspensa</option>
              <option value="PENDING">Pendente</option>
            </select>
            {organization.isCurrent && <small>Sua própria empresa não pode ser suspensa.</small>}
          </Field>
        </Style.FormGrid>
        {error && <ErrorText role="alert">{error}</ErrorText>}
        <Style.Actions>
          <Button type="submit" disabled={pending}>
            {pending ? "Salvando…" : "Salvar alterações"}
          </Button>
          {saved && <Muted role="status">✓ Salvo</Muted>}
        </Style.Actions>
      </Style.Form>
    </Card>
  );
}

/**
 * Adicionar usuário: nome + e-mail bastam (vira convite). O ID do objeto é opcional,
 * porque a busca de pessoas só enxerga o diretório da SUA empresa, não o do cliente.
 */
function NewUserForm({ organizationId, onCreated }: { organizationId: string; onCreated: () => void }) {
  const empty = { name: "", email: "", aadObjectId: "" };
  const [form, setForm] = useState(empty);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      await createPlatformUser(organizationId, {
        name: form.name,
        email: form.email,
        aadObjectId: form.aadObjectId.trim() || undefined,
      });
      setForm(empty);
      onCreated();
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <Style.Form onSubmit={submit}>
      <Style.FormGrid>
        <Field>
          Nome
          <input
            required
            maxLength={100}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </Field>
        <Field>
          E-mail corporativo
          <input
            required
            type="email"
            maxLength={254}
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
        </Field>
        <Field>
          ID do objeto (opcional)
          <input
            placeholder="Sem ele, vira convite"
            value={form.aadObjectId}
            onChange={(event) => setForm({ ...form, aadObjectId: event.target.value })}
          />
        </Field>
      </Style.FormGrid>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Style.Actions>
        <Button type="submit" disabled={pending}>
          {pending ? "Adicionando…" : "+ Adicionar usuário"}
        </Button>
      </Style.Actions>
    </Style.Form>
  );
}

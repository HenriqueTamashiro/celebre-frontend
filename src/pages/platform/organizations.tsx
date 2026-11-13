import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import LoadState from "../../components/load-state";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import {
  createOrganization,
  listOrganizations,
  STATUS_LABEL,
  type NewOrganization,
  type OrganizationSummary,
} from "../../services/platform";
import { Button, Card, CardHeader, ErrorText, Field, Muted, PageHeader } from "../../styles/ui";
import { initials } from "../../utils/celebration-format";
import * as Style from "./styled";

const STATUS_TONE = { ACTIVE: "green", PENDING: "yellow", SUSPENDED: "red" } as const;

/**
 * /plataforma/empresas — empresas clientes do Celebre (só admins da plataforma).
 * Clique numa empresa → /plataforma/empresas/:id, com os usuários dela.
 */
export default function PlatformOrganizations() {
  const navigate = useNavigate();
  const { state, reload } = useApiResource(listOrganizations);
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader>
        <div>
          <h1>Empresas clientes</h1>
          <Muted>Cada empresa é um tenant da Microsoft, com datas, canais e usuários separados.</Muted>
        </div>
        {!creating && <Button onClick={() => setCreating(true)}>+ Nova empresa</Button>}
      </PageHeader>

      <Style.Stack>
        {creating && (
          <NewOrganizationForm
            onCancel={() => setCreating(false)}
            onCreated={(organization) => navigate(`/plataforma/empresas/${organization.id}`)}
          />
        )}

        <LoadState state={state} onRetry={reload}>
          {(organizations) =>
            organizations.length === 0 ? (
              <Muted>Nenhuma empresa cadastrada.</Muted>
            ) : (
              <Style.Rows>
                {organizations.map((organization) => (
                  <Style.Row
                    key={organization.id}
                    $clickable
                    role="link"
                    tabIndex={0}
                    onClick={() => navigate(`/plataforma/empresas/${organization.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") navigate(`/plataforma/empresas/${organization.id}`);
                    }}
                  >
                    <Style.Avatar aria-hidden>{initials(organization.name)}</Style.Avatar>
                    <Style.Identity>
                      <strong>
                        {organization.name}
                        {organization.isCurrent && " (sua empresa)"}
                      </strong>
                      <small>Tenant: {organization.tenantId ?? "não vinculado"}</small>
                    </Style.Identity>
                    <Style.Counts>
                      <span>
                        <strong>{organization.users}</strong> usuários
                      </span>
                      <span>
                        <strong>{organization.employees}</strong> funcionários
                      </span>
                      <span>
                        <strong>{organization.channels}</strong> canais
                      </span>
                    </Style.Counts>
                    <Style.Badge $tone={STATUS_TONE[organization.status]}>
                      {STATUS_LABEL[organization.status]}
                    </Style.Badge>
                  </Style.Row>
                ))}
              </Style.Rows>
            )
          }
        </LoadState>
      </Style.Stack>
    </>
  );
}

/**
 * Nova empresa + primeiro admin (opcional). Sem o ID do objeto, o admin vira CONVITE:
 * o primeiro login Microsoft com aquele e-mail, no tenant da empresa, faz o vínculo.
 */
function NewOrganizationForm({
  onCancel,
  onCreated,
}: {
  onCancel: () => void;
  onCreated: (organization: OrganizationSummary) => void;
}) {
  const [form, setForm] = useState({ name: "", tenantId: "", adminName: "", adminEmail: "", adminAadObjectId: "" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  /** `[name]: value` troca só a chave daquele campo; `...current` copia as outras. */
  const update = (name: keyof typeof form, value: string) => setForm((current) => ({ ...current, [name]: value }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    // Campos vazios não são enviados: `|| undefined` some com eles do JSON.
    const input: NewOrganization = {
      name: form.name,
      tenantId: form.tenantId,
      adminName: form.adminName.trim() || undefined,
      adminEmail: form.adminEmail.trim() || undefined,
      adminAadObjectId: form.adminAadObjectId.trim() || undefined,
    };
    try {
      onCreated(await createOrganization(input));
    } catch (caught) {
      setError(describeError(caught));
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <h2>Nova empresa</h2>
          <p>O administrador de TI da empresa informa o ID do locatário e consente o app depois.</p>
        </div>
      </CardHeader>
      <Style.Form onSubmit={submit}>
        <Style.FormGrid>
          <Field>
            Nome da empresa
            <input
              required
              maxLength={150}
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
            />
          </Field>
          <Field>
            ID do locatário (tenant)
            <input
              required
              placeholder="aaaa1111-2222-4333-8444-555566667777"
              value={form.tenantId}
              onChange={(event) => update("tenantId", event.target.value)}
            />
            <small>Portal do Azure → Microsoft Entra ID → Visão geral.</small>
          </Field>
        </Style.FormGrid>

        <Muted>Primeiro administrador (opcional — dá para adicionar depois)</Muted>
        <Style.FormGrid>
          <Field>
            Nome
            <input
              maxLength={100}
              value={form.adminName}
              onChange={(event) => update("adminName", event.target.value)}
            />
          </Field>
          <Field>
            E-mail corporativo
            <input
              type="email"
              maxLength={254}
              placeholder="joana@empresa.com.br"
              value={form.adminEmail}
              onChange={(event) => update("adminEmail", event.target.value)}
            />
          </Field>
          <Field>
            ID do objeto (opcional)
            <input
              placeholder="Sem ele, vira convite"
              value={form.adminAadObjectId}
              onChange={(event) => update("adminAadObjectId", event.target.value)}
            />
            <small>Sem o ID, o primeiro login Microsoft com o e-mail faz o vínculo.</small>
          </Field>
        </Style.FormGrid>

        {error && <ErrorText role="alert">{error}</ErrorText>}
        <Style.Actions>
          <Button type="submit" disabled={pending}>
            {pending ? "Criando…" : "Criar empresa"}
          </Button>
          <Button type="button" $variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
        </Style.Actions>
      </Style.Form>
    </Card>
  );
}

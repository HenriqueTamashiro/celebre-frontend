import { useCallback, useState } from "react";
import { useLayout } from "../../components/app-layout/context";
import LoadState from "../../components/load-state";
import { useApiResource } from "../../hooks/useApiResource";
import { listOrganizations, listPlatformUsers } from "../../services/platform";
import { Card, Field, Muted, PageHeader } from "../../styles/ui";
import * as Style from "./styled";
import UsersTable from "./users-table";

/**
 * /plataforma/usuarios — usuários de todas as empresas, com filtro por empresa.
 * Para adicionar alguém, entre na empresa (o usuário sempre pertence a uma).
 */
export default function PlatformUsers() {
  const { profile } = useLayout();
  const [organizationId, setOrganizationId] = useState("");
  const { state: organizations } = useApiResource(listOrganizations);
  // "" = todas; o filtro vira ?organizationId=… na chamada.
  const load = useCallback(
    (signal: AbortSignal) => listPlatformUsers(organizationId || undefined, signal),
    [organizationId],
  );
  const { state, reload } = useApiResource(load);

  const current = organizations.status === "success" ? organizations.data.find((item) => item.isCurrent) : undefined;

  return (
    <>
      <PageHeader>
        <div>
          <h1>Usuários</h1>
          <Muted>
            Pessoas com acesso ao painel, de todas as empresas. Cada uma entra com a conta Microsoft da empresa.
          </Muted>
        </div>
      </PageHeader>

      <Style.Stack>
        <Card>
          <Field style={{ maxWidth: 320 }}>
            Empresa
            <select value={organizationId} onChange={(event) => setOrganizationId(event.target.value)}>
              <option value="">Todas</option>
              {organizations.status === "success" &&
                organizations.data.map((organization) => (
                  <option key={organization.id} value={organization.id}>
                    {organization.name}
                  </option>
                ))}
            </select>
          </Field>
        </Card>

        <LoadState state={state} onRetry={reload}>
          {(users) => (
            <UsersTable
              users={users}
              currentUserId={profile?.id}
              currentOrganizationId={current?.id}
              showOrganization={!organizationId}
              onChanged={reload}
            />
          )}
        </LoadState>
      </Style.Stack>
    </>
  );
}

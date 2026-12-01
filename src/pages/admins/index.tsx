import { useState } from "react";
import LoadState from "../../components/load-state";
import PersonPicker from "../../components/person-picker";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import { addAdmin, listAdmins, removeAdmin, type Admin } from "../../services/admins";
import { MicrosoftSessionError, type DirectoryUser } from "../../services/directory";
import { Button, Card, ErrorText, Muted, PageHeader, Tag } from "../../styles/ui";
import * as Style from "./styled";

/**
 * Quem pode entrar no painel. A permissão fica no Celebre (tabela app_user);
 * a conta Microsoft só confirma quem a pessoa é.
 */
export default function Admins() {
  const { state, reload } = useApiResource(listAdmins);
  const [error, setError] = useState("");

  async function add(person: DirectoryUser) {
    setError("");
    try {
      await addAdmin(person.id);
      reload();
    } catch (caught) {
      setError(caught instanceof MicrosoftSessionError ? caught.message : describeError(caught));
    }
  }

  async function remove(admin: Admin) {
    if (!window.confirm(`Remover o acesso de "${admin.name}"?`)) return;
    setError("");
    try {
      await removeAdmin(admin.id);
      reload();
    } catch (caught) {
      setError(describeError(caught));
    }
  }

  return (
    <>
      <PageHeader>
        <div>
          <h1>Administradores</h1>
          <Muted>
            Quem pode entrar no painel desta empresa e usar os comandos de admin do bot no Teams (configurar canal,
            anunciar hoje). Os demais funcionários só recebem as mensagens.
          </Muted>
        </div>
      </PageHeader>

      <Style.Section>
        <Card>
          <PersonPicker label="Dar acesso a uma pessoa" onSelect={(person) => void add(person)} />
        </Card>

        {error && <ErrorText role="alert">{error}</ErrorText>}

        <LoadState state={state} onRetry={reload}>
          {(admins) => (
            <Card>
              <Style.List>
                {admins.map((admin) => (
                  <li key={admin.id}>
                    <div>
                      <strong>{admin.name}</strong>
                      <Muted>{admin.email}</Muted>
                      {!admin.hasMicrosoftAccount && <Tag>Só senha</Tag>}
                    </div>
                    <Button $variant="danger" onClick={() => void remove(admin)}>
                      Remover
                    </Button>
                  </li>
                ))}
              </Style.List>
            </Card>
          )}
        </LoadState>
      </Style.Section>
    </>
  );
}

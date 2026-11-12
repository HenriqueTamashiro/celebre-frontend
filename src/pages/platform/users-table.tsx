import { useState, type FormEvent } from "react";
import { describeError } from "../../hooks/useApiResource";
import { deletePlatformUser, updatePlatformUser, type PlatformUser, type UserChanges } from "../../services/platform";
import { Button, ErrorText, Field, Muted } from "../../styles/ui";
import { initials } from "../../utils/celebration-format";
import * as Style from "./styled";

/**
 * Tabela de usuários da área da plataforma. Usada no painel de uma empresa e na lista geral.
 *
 * As travas ("não desative a si mesmo", "cliente não vira admin da plataforma") também
 * existem no backend; aqui elas só desabilitam o botão para não oferecer o que vai falhar.
 */
export default function UsersTable({
  users,
  currentUserId,
  currentOrganizationId,
  showOrganization = false,
  onChanged,
}: {
  users: PlatformUser[];
  currentUserId?: string;
  /** Empresa de quem está logado: só gente dela pode virar admin da plataforma. */
  currentOrganizationId?: string;
  showOrganization?: boolean;
  onChanged: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  /** Roda uma alteração, mostra o erro do backend se houver e recarrega a lista. */
  async function run(user: PlatformUser, action: () => Promise<unknown>) {
    setBusyId(user.id);
    setError("");
    try {
      await action();
      onChanged();
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setBusyId(null);
    }
  }

  const change = (user: PlatformUser, changes: UserChanges) => run(user, () => updatePlatformUser(user.id, changes));

  function remove(user: PlatformUser) {
    if (!window.confirm(`Excluir o acesso de "${user.name}" (${user.email})?`)) return;
    void run(user, () => deletePlatformUser(user.id));
  }

  if (users.length === 0) return <Muted>Nenhum usuário.</Muted>;

  return (
    <Style.Stack>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Style.Rows>
        {users.map((user) => {
          const isSelf = user.id === currentUserId;
          const sameOrganization = user.organizationId === currentOrganizationId;
          const busy = busyId === user.id;

          if (editingId === user.id) {
            return (
              <Style.Row key={user.id}>
                <EditUserForm
                  user={user}
                  onCancel={() => setEditingId(null)}
                  onSave={async (changes) => {
                    await change(user, changes);
                    setEditingId(null);
                  }}
                />
              </Style.Row>
            );
          }

          return (
            <Style.Row key={user.id} $muted={!user.active}>
              <Style.Avatar $round aria-hidden>
                {initials(user.name)}
              </Style.Avatar>
              <Style.Identity>
                <strong>
                  {user.name}
                  {isSelf && " (você)"}
                </strong>
                <small>
                  {user.email}
                  {showOrganization && ` · ${user.organizationName}`}
                </small>
              </Style.Identity>
              <Style.Badges>
                {user.active ? (
                  <Style.Badge $tone="green">Ativo</Style.Badge>
                ) : (
                  <Style.Badge $tone="gray">Inativo</Style.Badge>
                )}
                {user.invitePending && <Style.Badge $tone="yellow">Convite pendente</Style.Badge>}
                {user.hasMicrosoftAccount && <Style.Badge $tone="gray">Microsoft</Style.Badge>}
                {user.hasPassword && <Style.Badge $tone="gray">Senha</Style.Badge>}
                {user.platformAdmin && <Style.Badge $tone="violet">Admin da plataforma</Style.Badge>}
              </Style.Badges>
              <Style.Actions>
                <Style.LinkButton type="button" disabled={busy} onClick={() => setEditingId(user.id)}>
                  Editar
                </Style.LinkButton>
                <Style.LinkButton
                  type="button"
                  disabled={busy || isSelf}
                  title={isSelf ? "Você não pode desativar a si mesmo." : undefined}
                  onClick={() => void change(user, { active: !user.active })}
                >
                  {user.active ? "Desativar" : "Ativar"}
                </Style.LinkButton>
                {sameOrganization && (
                  <Style.LinkButton
                    type="button"
                    disabled={busy || (isSelf && user.platformAdmin)}
                    onClick={() => void change(user, { platformAdmin: !user.platformAdmin })}
                  >
                    {user.platformAdmin ? "Tirar da plataforma" : "Tornar admin da plataforma"}
                  </Style.LinkButton>
                )}
                <Style.LinkButton type="button" $danger disabled={busy || isSelf} onClick={() => remove(user)}>
                  Excluir
                </Style.LinkButton>
              </Style.Actions>
            </Style.Row>
          );
        })}
      </Style.Rows>
    </Style.Stack>
  );
}

/** Edita nome, e-mail e o vínculo com a Microsoft. Envia só o que mudou. */
function EditUserForm({
  user,
  onCancel,
  onSave,
}: {
  user: PlatformUser;
  onCancel: () => void;
  onSave: (changes: UserChanges) => Promise<void>;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [unlink, setUnlink] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const changes: UserChanges = {};
    if (name.trim() !== user.name) changes.name = name.trim();
    if (email.trim().toLowerCase() !== user.email) changes.email = email.trim();
    if (unlink) changes.aadObjectId = "";
    if (Object.keys(changes).length === 0) return onCancel();
    void onSave(changes);
  }

  return (
    <Style.Form onSubmit={submit} style={{ width: "100%" }}>
      <Style.FormGrid>
        <Field>
          Nome
          <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field>
          E-mail
          <input
            required
            type="email"
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
      </Style.FormGrid>
      {user.hasMicrosoftAccount && (
        <Style.CheckField>
          <input type="checkbox" checked={unlink} onChange={(event) => setUnlink(event.target.checked)} />
          Desvincular a conta Microsoft (o próximo login com este e-mail vincula de novo)
        </Style.CheckField>
      )}
      <Style.Actions>
        <Button type="submit">Salvar</Button>
        <Button type="button" $variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </Style.Actions>
    </Style.Form>
  );
}

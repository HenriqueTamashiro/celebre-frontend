import { useState } from "react";
import LoadState from "../../components/load-state";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import {
  getDirectorySync,
  runDirectorySync,
  setDirectorySync,
  type DirectorySyncStatus,
  type SyncResult,
  type SyncRowStatus,
} from "../../services/directory-sync";
import { Button, Card, CardHeader, ErrorText, Muted, Toggle } from "../../styles/ui";
import * as Style from "./styled";

const STATUS: Record<SyncRowStatus, string> = {
  new: "Entra na tabela",
  updated: "Completa dados",
  excluded: "Apagada antes",
};

/**
 * Carrega as pessoas do Microsoft Entra ID na tabela: nome, e-mail, cargo, nascimento e
 * admissão. Só completa o que está vazio; nunca sobrescreve nem apaga.
 *
 * - Agora: com o login Microsoft do admin, com prévia antes de gravar;
 * - Automática: o servidor faz sozinho, todo dia às 8h30.
 */
export default function SyncPanel({ onSynced }: { onSynced: () => void }) {
  const { state, reload } = useApiResource(getDirectorySync);
  const [preview, setPreview] = useState<SyncResult | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function run(dryRun: boolean) {
    setPending(true);
    setError("");
    try {
      const result = await runDirectorySync(dryRun);
      if (dryRun) {
        setPreview(result);
      } else {
        setPreview(null);
        onSynced();
      }
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  const changes = preview ? preview.rows.filter((row) => row.status !== "excluded").length : 0;

  return (
    <Card>
      <CardHeader>
        <div>
          <h2>Sincronizar com a Microsoft</h2>
          <p>
            Traz as pessoas do Entra ID: nome, e-mail, cargo, nascimento e admissão. Só completa o que está vazio aqui;
            nunca sobrescreve nem apaga.
          </p>
        </div>
      </CardHeader>

      <Style.SyncActions>
        <Button type="button" $variant="ghost" disabled={pending} onClick={() => void run(true)}>
          {pending && !preview ? "Buscando…" : "Buscar na Microsoft"}
        </Button>
        <LoadState state={state} onRetry={reload}>
          {(status) => <AutomaticToggle initial={status} />}
        </LoadState>
      </Style.SyncActions>

      {error && <ErrorText role="alert">{error}</ErrorText>}

      {preview && (
        <Style.SyncPreview>
          <Muted>
            {preview.people} pessoa(s) na Microsoft · {preview.rows.filter((r) => r.status === "new").length} nova(s) ·{" "}
            {preview.rows.filter((r) => r.status === "updated").length} para completar · {preview.unchanged} já em dia
          </Muted>
          {preview.limited && (
            <Style.LimitedNotice role="note">
              <strong>Vieram só nome, e-mail e a @menção.</strong> Para trazer também cargo, nascimento e admissão, o
              admin de TI precisa liberar a permissão <code>User.Read.All</code> para o Celebre no Azure (passo a passo
              em docs/sincronizacao-microsoft.md). Enquanto isso, as datas podem ser preenchidas na tabela ou por
              planilha.
            </Style.LimitedNotice>
          )}
          {preview.rows.length > 0 && (
            <Style.SyncList>
              {preview.rows.map((row) => (
                <li key={row.personId}>
                  <strong>{row.name}</strong>
                  <Style.SyncStatus $status={row.status}>{STATUS[row.status]}</Style.SyncStatus>
                  <span>{row.changes.join(" · ")}</span>
                </li>
              ))}
            </Style.SyncList>
          )}
          <Button type="button" disabled={pending || changes === 0} onClick={() => void run(false)}>
            {pending ? "Gravando…" : `Aplicar ${changes} alteração(ões)`}
          </Button>
        </Style.SyncPreview>
      )}
    </Card>
  );
}

function AutomaticToggle({ initial }: { initial: DirectorySyncStatus }) {
  const [status, setStatus] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function toggle(enabled: boolean) {
    setPending(true);
    setError("");
    try {
      setStatus(await setDirectorySync(enabled));
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  const lastRun = status.syncedAt
    ? new Date(status.syncedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
    : null;

  return (
    <div>
      <Toggle>
        <input
          type="checkbox"
          checked={status.enabled}
          disabled={pending || (!status.available && !status.enabled)}
          onChange={(event) => void toggle(event.target.checked)}
        />
        <span>
          <strong>Sincronizar sozinho todo dia (8h30)</strong>
          <small>
            {!status.available
              ? "Indisponível: falta configurar as credenciais do app no servidor."
              : status.enabled && lastRun
                ? `Última rodada: ${lastRun}${status.error ? "" : " ✅"}`
                : "Pessoas novas entram na tabela sem ninguém precisar cadastrar."}
          </small>
        </span>
      </Toggle>
      {status.enabled && status.error && <ErrorText role="alert">Última rodada falhou: {status.error}</ErrorText>}
      {error && <ErrorText role="alert">{error}</ErrorText>}
    </div>
  );
}

import { useState } from "react";
import LoadState from "../../components/load-state";
import { describeError, useApiResource } from "../../hooks/useApiResource";
import {
  createEmployeeBackup,
  listEmployeeBackups,
  restoreEmployeeBackup,
  type EmployeeBackup,
} from "../../services/employee-backups";
import { Button, Card, CardHeader, ErrorText, Muted } from "../../styles/ui";
import * as Style from "./styled";

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

/**
 * Backups da tabela de funcionários. O servidor cria um sozinho antes de sincronizar,
 * importar planilha, apagar funcionário ou coluna; o admin pode criar outro quando quiser.
 *
 *   Restaurar → a tabela volta a ser a do backup (pessoas, colunas extras e "apagados")
 *             → a tabela de agora vira um backup novo ("Antes de restaurar…"): dá para desfazer.
 */
export default function BackupsPanel({ onRestored }: { onRestored: () => void }) {
  const { state, reload } = useApiResource(listEmployeeBackups);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function run(work: () => Promise<string>) {
    setPending(true);
    setError("");
    setMessage("");
    try {
      setMessage(await work());
      reload();
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  function restore(backup: EmployeeBackup) {
    const question =
      `Voltar a tabela para ${dateTime(backup.createdAt)} (${backup.employeeCount} funcionário(s))?\n\n` +
      "Quem entrou depois sai, quem saiu volta e os valores editados voltam ao que eram. " +
      "A tabela de agora fica guardada como um backup novo, para desfazer se precisar.";
    if (!window.confirm(question)) return;
    void run(async () => {
      await restoreEmployeeBackup(backup.id);
      onRestored();
      return `Tabela restaurada para ${dateTime(backup.createdAt)}.`;
    });
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <h2>Backups da tabela</h2>
          <p>
            Criados sozinhos antes de sincronizar, importar planilha ou apagar um funcionário ou coluna. Guardamos os 20
            mais recentes.
          </p>
        </div>
      </CardHeader>

      <Style.SyncActions>
        <Button
          type="button"
          $variant="ghost"
          disabled={pending}
          onClick={() => void run(async () => (await createEmployeeBackup(), "Backup criado."))}
        >
          Criar backup agora
        </Button>
      </Style.SyncActions>

      {message && <Muted role="status">{message}</Muted>}
      {error && <ErrorText role="alert">{error}</ErrorText>}

      <LoadState state={state} onRetry={reload}>
        {(backups) =>
          backups.length === 0 ? (
            <Muted>Nenhum backup ainda.</Muted>
          ) : (
            <Style.BackupList>
              {backups.map((backup) => (
                <li key={backup.id}>
                  <strong>{dateTime(backup.createdAt)}</strong>
                  <span>{backup.reason}</span>
                  <Muted>{backup.employeeCount} funcionário(s)</Muted>
                  <Button type="button" $variant="ghost" disabled={pending} onClick={() => restore(backup)}>
                    Restaurar
                  </Button>
                </li>
              ))}
            </Style.BackupList>
          )
        }
      </LoadState>
    </Card>
  );
}

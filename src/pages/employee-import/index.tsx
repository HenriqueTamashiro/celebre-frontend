import { useState, type ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { describeError } from "../../hooks/useApiResource";
import { importEmployees, type ImportResult, type ImportRow } from "../../services/employees";
import { Button, Card, ErrorText, Muted, PageHeader } from "../../styles/ui";
import { downloadTemplate, readEmployeeSheet } from "../../utils/employee-sheet";
import ImportInstructions from "./instructions";
import * as Style from "./styled";

const STATUS_LABEL = {
  ok: "Será importado",
  duplicate: "Já na tabela",
  error: "Erro",
} as const;

/**
 * Fluxo: baixar o modelo → escolher o .xlsx → prévia (dryRun) → importar.
 *
 * O arquivo é lido aqui, no navegador; o backend recebe só as linhas e confere cada uma
 * com as mesmas regras do formulário. Nada é gravado antes de "Importar".
 */
export default function EmployeeImport() {
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [preview, setPreview] = useState<ImportResult | null>(null);
  const [imported, setImported] = useState<ImportResult | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // permite escolher o mesmo arquivo de novo depois de corrigir
    if (!file) return;

    setPending(true);
    setError("");
    setPreview(null);
    setImported(null);
    try {
      const sheetRows = await readEmployeeSheet(file);
      if (sheetRows.length === 0) throw new Error("A aba Funcionários não tem linhas preenchidas.");
      setRows(sheetRows);
      setPreview(await importEmployees(sheetRows, true));
    } catch (caught) {
      setError(caught instanceof Error && !("status" in caught) ? caught.message : describeError(caught));
    } finally {
      setPending(false);
    }
  }

  async function confirmImport() {
    setPending(true);
    setError("");
    try {
      setImported(await importEmployees(rows, false));
      setPreview(null);
    } catch (caught) {
      setError(describeError(caught));
    } finally {
      setPending(false);
    }
  }

  const toCreate = preview?.rows.filter((row) => row.status === "ok").length ?? 0;

  return (
    <>
      <PageHeader>
        <div>
          <h1>Importar planilha</h1>
          <Muted>Cadastre vários funcionários de uma vez a partir de um arquivo do Excel (.xlsx).</Muted>
        </div>
        <Button $variant="ghost" type="button" onClick={() => void downloadTemplate()}>
          Baixar modelo
        </Button>
      </PageHeader>

      <Style.Section>
        <Card>
          <ImportInstructions open={!preview && !imported} />
        </Card>

        <Card>
          <Style.Picker>
            <span>Escolha a planilha preenchida a partir do modelo:</span>
            <input type="file" accept=".xlsx" disabled={pending} onChange={(event) => void handleFile(event)} />
            {pending && <Muted>Conferindo…</Muted>}
          </Style.Picker>
        </Card>

        {error && <ErrorText role="alert">{error}</ErrorText>}

        {imported && (
          <Card>
            <h2>✅ {imported.created} funcionário(s) importado(s)</h2>
            {imported.duplicates > 0 && <Muted>{imported.duplicates} já estavam na tabela e foram ignorados.</Muted>}
            <Style.Actions>
              <Button as={Link} to="/funcionarios">
                Ver funcionários
              </Button>
            </Style.Actions>
          </Card>
        )}

        {preview && (
          <Card>
            <Style.Summary>
              <strong>{toCreate} para importar</strong>
              <span>{preview.duplicates} já na tabela</span>
              <span>{preview.errors} com erro</span>
            </Style.Summary>
            {preview.errors > 0 && (
              <ErrorText role="alert">Corrija as linhas com erro na planilha e escolha o arquivo de novo.</ErrorText>
            )}

            <Style.TableWrapper>
              <Style.Table>
                <thead>
                  <tr>
                    <th>Linha</th>
                    <th>Nome</th>
                    <th>Situação</th>
                    <th>Detalhes</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.map((row) => (
                    <tr key={row.line}>
                      <td>{row.line}</td>
                      <td>{row.label}</td>
                      <td>
                        <Style.Status $status={row.status}>{STATUS_LABEL[row.status]}</Style.Status>
                        {row.mention && <Muted>com @menção</Muted>}
                      </td>
                      <td>{row.message}</td>
                    </tr>
                  ))}
                </tbody>
              </Style.Table>
            </Style.TableWrapper>

            <Style.Actions>
              <Button
                type="button"
                disabled={pending || preview.errors > 0 || toCreate === 0}
                onClick={() => void confirmImport()}
              >
                {pending ? "Importando…" : `Importar ${toCreate} funcionário(s)`}
              </Button>
              <Button as={Link} to="/funcionarios" $variant="ghost">
                Cancelar
              </Button>
            </Style.Actions>
          </Card>
        )}
      </Style.Section>
    </>
  );
}

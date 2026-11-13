import { MAX_IMPORT_ROWS } from "../../utils/employee-sheet";
import * as Style from "./styled";

const COLUMNS = [
  { name: "Nome", when: "Sempre", format: <>Como deve aparecer nas mensagens. Ex.: <code>Maria Silva</code></> },
  {
    name: "E-mail",
    when: "Opcional",
    format: (
      <>
        E-mail corporativo, para a pessoa ser @mencionada. Ex.: <code>maria.silva@empresa.com</code>
      </>
    ),
  },
  {
    name: "Data de nascimento",
    when: "Opcional",
    format: (
      <>
        <code>15/03/1990</code> ou <code>15/03</code>. A idade nunca aparece nas mensagens.
      </>
    ),
  },
  {
    name: "Admissão",
    when: "Opcional",
    format: (
      <>
        <code>10/02/2020</code>, com o ano: é com ele que se contam os anos de casa.
      </>
    ),
  },
  { name: "Cargo", when: "Opcional", format: <>Ex.: <code>Analista de RH</code></> },
];

/**
 * Como preencher a planilha. Fica aberto até o admin escolher um arquivo; depois,
 * recolhido, para a prévia ganhar espaço (o <details> continua clicável).
 */
export default function ImportInstructions({ open }: { open: boolean }) {
  return (
    <Style.Instructions open={open}>
      <summary>Como preparar e enviar a planilha</summary>

      <h3>Passo a passo</h3>
      <ol>
        <li>
          Clique em <strong>Baixar modelo</strong> e abra o arquivo no Excel.
        </li>
        <li>
          Preencha a aba <strong>Funcionários</strong>, uma pessoa por linha, a partir da linha 2. A linha 1 é o
          cabeçalho e não pode ser apagada nem renomeada.
        </li>
        <li>
          Salve como <strong>.xlsx</strong> e escolha o arquivo abaixo.
        </li>
        <li>Confira a prévia: cada linha mostra se será importada, se a pessoa já estava na tabela ou qual é o erro.</li>
        <li>
          Se houver erro, corrija na planilha e escolha o arquivo de novo. Sem erros, clique em{" "}
          <strong>Importar</strong>.
        </li>
      </ol>

      <h3>Colunas da planilha</h3>
      <Style.TableWrapper>
        <Style.Table>
          <thead>
            <tr>
              <th>Coluna</th>
              <th>Quando preencher</th>
              <th>Formato e exemplo</th>
            </tr>
          </thead>
          <tbody>
            {COLUMNS.map((column) => (
              <tr key={column.name}>
                <td>
                  <strong>{column.name}</strong>
                </td>
                <td>{column.when}</td>
                <td>{column.format}</td>
              </tr>
            ))}
          </tbody>
        </Style.Table>
      </Style.TableWrapper>

      <h3>Bom saber</h3>
      <ul>
        <li>No máximo {MAX_IMPORT_ROWS} linhas por planilha.</li>
        <li>Quem já está na tabela (mesmo e-mail ou mesmo nome) é ignorado: reenviar a planilha não duplica ninguém.</li>
        <li>Colunas extras (como Hobby) são preenchidas depois, direto na tabela de funcionários.</li>
      </ul>
    </Style.Instructions>
  );
}

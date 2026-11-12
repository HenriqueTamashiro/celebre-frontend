import { MAX_IMPORT_ROWS } from "../../utils/celebration-sheet";
import * as Style from "./styled";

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
          Preencha a aba <strong>Datas</strong>, uma celebração por linha, a partir da linha 2. A linha 1 é o
          cabeçalho e não pode ser apagada nem renomeada.
        </li>
        <li>
          Salve como <strong>.xlsx</strong> e escolha o arquivo abaixo.
        </li>
        <li>
          Confira a prévia: cada linha mostra se será importada, se já estava cadastrada ou qual é o erro.
        </li>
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
            <tr>
              <td>
                <strong>Tipo</strong>
              </td>
              <td>Sempre</td>
              <td>
                <code>Aniversário</code>, <code>Tempo de empresa</code> ou <code>Data especial</code>
              </td>
            </tr>
            <tr>
              <td>
                <strong>Nome</strong>
              </td>
              <td>Aniversário e Tempo de empresa</td>
              <td>
                Nome como deve aparecer no card. Ex.: <code>Maria Silva</code> (até 150 caracteres)
              </td>
            </tr>
            <tr>
              <td>
                <strong>E-mail</strong>
              </td>
              <td>Opcional</td>
              <td>
                E-mail corporativo, para a pessoa ser @mencionada e notificada. Ex.:{" "}
                <code>maria.silva@empresa.com</code>
              </td>
            </tr>
            <tr>
              <td>
                <strong>Data</strong>
              </td>
              <td>Sempre</td>
              <td>
                <code>15/03</code> ou <code>15/03/1990</code>. Também aceita célula de data do Excel.
              </td>
            </tr>
            <tr>
              <td>
                <strong>Título</strong>
              </td>
              <td>Data especial</td>
              <td>
                Ex.: <code>Fundação da empresa</code> (até 150 caracteres)
              </td>
            </tr>
            <tr>
              <td>
                <strong>Mensagem</strong>
              </td>
              <td>Opcional</td>
              <td>Texto extra exibido no card. Ex.: <code>Obrigado por tudo!</code> (até 500 caracteres)</td>
            </tr>
          </tbody>
        </Style.Table>
      </Style.TableWrapper>

      <h3>O que cada tipo precisa</h3>
      <Style.TableWrapper>
        <Style.Table>
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Obrigatório</th>
              <th>Sobre o ano</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>🎂 Aniversário</td>
              <td>Nome e data</td>
              <td>Ignorado: a idade nunca é exibida. Pode usar só dia e mês.</td>
            </tr>
            <tr>
              <td>🏆 Tempo de empresa</td>
              <td>Nome e data de admissão com ano</td>
              <td>
                Obrigatório. Ex.: <code>10/02/2020</code> vira “completa 6 anos de empresa” em 2026.
              </td>
            </tr>
            <tr>
              <td>📅 Data especial</td>
              <td>Título e data</td>
              <td>Opcional. Com o ano, o card conta os anos (“16 anos de Fundação da empresa”).</td>
            </tr>
          </tbody>
        </Style.Table>
      </Style.TableWrapper>

      <h3>Regras da importação</h3>
      <ul>
        <li>
          Só é lida a <strong>primeira aba</strong> da planilha. A aba Instruções do modelo é ignorada.
        </li>
        <li>
          Linhas totalmente vazias são ignoradas. Até {MAX_IMPORT_ROWS} linhas por arquivo.
        </li>
        <li>
          <strong>Tudo ou nada:</strong> se uma linha tiver erro, nenhuma é gravada.
        </li>
        <li>
          <strong>Sem duplicar:</strong> o mesmo tipo, nome e dia/mês já cadastrado é ignorado, então pode reenviar
          a mesma planilha.
        </li>
        <li>
          A @menção pelo e-mail só funciona para quem entrou com a <strong>conta Microsoft</strong>. Sem ela, a data
          é importada sem @menção.
        </li>
        <li>
          Formatos aceitos: só <strong>.xlsx</strong>. Arquivos .xls ou .csv precisam ser salvos como .xlsx no Excel.
        </li>
      </ul>
    </Style.Instructions>
  );
}

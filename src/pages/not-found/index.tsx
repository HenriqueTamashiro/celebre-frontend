import { Link } from "react-router-dom";
import { Muted, PageHeader } from "../../styles/ui";

export default function NotFound() {
  return (
    <PageHeader>
      <div>
        <h1>Página não encontrada</h1>
        <Muted>
          <Link to="/">Voltar para o painel</Link>
        </Muted>
      </div>
    </PageHeader>
  );
}

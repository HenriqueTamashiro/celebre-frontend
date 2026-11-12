import type { ReactNode } from "react";
import type { Celebration } from "../../services/celebrations";
import { detail, displayName, initials, shortDate } from "../../utils/celebration-format";
import * as Style from "./styled";

interface Props {
  celebration: Celebration;
  /** Ano em que a data acontece — usado para calcular "6 anos de casa". */
  onYear: number;
  /** Conteúdo à direita: etiqueta (ex.: "Teams"), texto ("amanhã") ou botões. */
  aside?: ReactNode;
}

/**
 * Uma linha de lista, no estilo do mockup:
 *   (MC)  Marina Costa        15 out    [aside]
 *         Aniversário
 */
export default function CelebrationItem({ celebration, onYear, aside }: Props) {
  const name = displayName(celebration);
  return (
    <Style.Item>
      <Style.Avatar $type={celebration.type} aria-hidden>
        {initials(name)}
      </Style.Avatar>
      <Style.Body>
        <strong>{name}</strong>
        <span>{detail(celebration, onYear)}</span>
        {celebration.message && <em>“{celebration.message}”</em>}
      </Style.Body>
      <Style.DateLabel>{shortDate(celebration)}</Style.DateLabel>
      {aside && <Style.Aside>{aside}</Style.Aside>}
    </Style.Item>
  );
}

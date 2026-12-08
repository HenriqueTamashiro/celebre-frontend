import { Fragment } from "react";
import { parseMessage, type Span } from "../../utils/formatting";

/**
 * A mensagem como sai no Teams: **negrito**, _itálico_ e listas. Fica dentro do balão/
 * exemplo que já existe (white-space: pre-line), então as quebras de linha são "\n".
 * Só elementos do React: nada de HTML vindo do texto.
 */
export default function FormattedText({ text }: { text: string }) {
  const lines = parseMessage(text);
  return (
    <>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 && "\n"}
          {line.marker && `${line.marker} `}
          <Spans spans={line.spans} />
        </Fragment>
      ))}
    </>
  );
}

function Spans({ spans }: { spans: Span[] }) {
  return spans.map((span, index) =>
    span.kind === "text" ? (
      <Fragment key={index}>{span.text}</Fragment>
    ) : span.kind === "bold" ? (
      <strong key={index}>
        <Spans spans={span.children} />
      </strong>
    ) : (
      <em key={index}>
        <Spans spans={span.children} />
      </em>
    ),
  );
}

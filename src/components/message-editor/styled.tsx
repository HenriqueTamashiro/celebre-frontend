import styled from "styled-components";

/** "O que a IA recebe": mesmo visual do "Prompt enviado à IA" da Agenda. */
export const PromptBox = styled.details`
  margin-top: 14px;

  > summary {
    cursor: pointer;
    font-weight: 600;
    font-size: 0.9rem;
    margin-bottom: 4px;
  }

  details > summary {
    cursor: pointer;
    font-size: 0.8rem;
    margin-top: 8px;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const PromptText = styled.pre`
  margin: 6px 0 0;
  padding: 12px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surfaceRaised};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 0.78rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

export const TextAndExample = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const ExampleLabel = styled.span`
  display: block;
  margin-bottom: 6px;
  font-size: 0.85rem;
  font-weight: 500;
`;

/** Prévia do texto como sai no Teams. */
export const Example = styled.p`
  margin: 0;
  padding: 12px 14px;
  min-height: 96px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.accentBorder};
  background: ${({ theme }) => theme.colors.accentSoft};
  white-space: pre-line;
  font-size: 0.92rem;
  overflow-wrap: anywhere;
`;

export const Hint = styled.small`
  display: block;
  margin-top: 6px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

/** Tudo o que só vale com a IA ligada, um pouco recuado sob o "Escrever com IA". */
export const AiBlock = styled.div`
  display: grid;
  /* minmax(0, 1fr): a coluna cabe no cartão. Sem isso, ela cresce até o conteúdo mais
     largo (tons, prompt) e passa da borda direita no celular. */
  grid-template-columns: minmax(0, 1fr);
  gap: 4px;
  margin-top: 16px;
  padding: 16px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceRaised};
`;

export const Warning = styled.p`
  margin: 0 0 12px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.accentBorder};
  background: ${({ theme }) => theme.colors.accentSoft};
  font-size: 0.85rem;

  a {
    font-weight: 700;
  }
`;

export const Label = styled.span`
  display: block;
  margin-bottom: 6px;
  font-size: 0.85rem;
  font-weight: 500;
`;

export const Tones = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0 0 8px;
  padding: 0;

  li {
    list-style: none;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px 4px 3px 10px;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primary};
  }

  button {
    border: 0;
    background: transparent;
    color: inherit;
    font-size: 1rem;
    line-height: 1;
    padding: 0 5px;
    cursor: pointer;
  }

  button:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

export const AddTone = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 6px;

  input {
    flex: 1 1 140px;
    min-width: 0;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid ${({ theme }) => theme.colors.borderStrong};
    background: ${({ theme }) => theme.colors.inputBackground};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-size: 0.85rem;
  }

  button {
    padding: 7px 12px;
  }
`;

export const LinkButton = styled.button`
  border: 0;
  padding: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  font: inherit;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
`;

export const PreviewRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin-top: 12px;
`;

export const PreviewResult = styled.div<{ $ok: boolean }>`
  margin-top: 10px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid ${({ $ok, theme }) => ($ok ? theme.colors.border : `${theme.colors.danger}55`)};
  background: ${({ theme }) => theme.colors.surface};

  strong {
    font-size: 0.8rem;
    color: ${({ $ok, theme }) => ($ok ? theme.colors.textMuted : theme.colors.danger)};
  }

  p {
    margin: 6px 0 0;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
`;

/** "@ Marcar pessoa": busca e lista curta de funcionários. */
export const MentionPicker = styled.div`
  display: grid;
  gap: 6px;
  margin-top: 8px;
  padding: 10px;
  max-width: 420px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surfaceRaised};

  input {
    width: 100%;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }

  li button {
    width: 100%;
    text-align: left;
    padding: 6px 8px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      background: ${({ theme }) => theme.colors.primarySoft};
    }
  }

  small {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

/** Imagem do post: miniatura + ações. */
export const ImageRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;

  img {
    max-width: 180px;
    max-height: 180px;
    border-radius: 8px;
    border: 1px solid ${({ theme }) => theme.colors.border};
  }
`;

/** A imagem dentro do quadro "Exemplo", como sai no Teams (abaixo do texto). */
export const ExampleImage = styled.img`
  display: block;
  margin-top: 10px;
  max-width: 100%;
  max-height: 220px;
  border-radius: 6px;
`;

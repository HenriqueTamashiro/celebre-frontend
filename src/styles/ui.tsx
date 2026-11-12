import styled, { css } from "styled-components";

/**
 * Peças visuais reutilizadas por várias páginas (botões, cartões, campos).
 * Centralizar aqui evita que cada tela invente um botão diferente.
 */

export const Card = styled.section`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius};
  box-shadow: ${({ theme }) => theme.shadow};
  padding: 20px;

  h2 {
    margin: 0;
    font-size: 1rem;
    font-weight: 700;
  }
`;

/** Título + subtítulo pequenos no topo de um Card ("Próximas celebrações"). */
export const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: start;
  gap: 12px;
  margin-bottom: 16px;

  p {
    margin: 2px 0 0;
    font-size: 0.85rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }

  a {
    font-size: 0.85rem;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
  }
`;

/**
 * Variantes: primary (amarelo), ghost (contorno roxo), danger (contorno vermelho).
 * `$variant`: o "$" diz ao styled-components para NÃO repassar a prop ao HTML.
 */
export const Button = styled.button<{ $variant?: "primary" | "ghost" | "danger"; $block?: boolean }>`
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 9px 18px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.onAccent};
  background: ${({ theme }) => theme.colors.accent};
  text-decoration: none;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  width: ${({ $block }) => ($block ? "100%" : "auto")};
  transition: background 0.15s;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.accentHover};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  ${({ $variant, theme }) =>
    $variant === "ghost" &&
    css`
      background: ${theme.colors.surface};
      border-color: ${theme.colors.primary};
      color: ${theme.colors.primary};
      &:hover:not(:disabled) {
        background: ${theme.colors.primarySoft};
      }
    `}

  ${({ $variant, theme }) =>
    $variant === "danger" &&
    css`
      background: ${theme.colors.surface};
      border-color: ${theme.colors.danger}66;
      color: ${theme.colors.danger};
      &:hover:not(:disabled) {
        background: ${theme.colors.danger}12;
      }
    `}
`;

export const Field = styled.label`
  display: grid;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};

  input,
  select,
  textarea {
    width: 100%;
    padding: 9px 12px;
    border-radius: 8px;
    border: 1px solid ${({ theme }) => theme.colors.borderStrong};
    background: ${({ theme }) => theme.colors.inputBackground};
    color: ${({ theme }) => theme.colors.text};
    font-weight: 400;
  }

  input::placeholder,
  textarea::placeholder {
    color: #aaa3ae;
  }

  small {
    font-weight: 400;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

/** Rótulo pequeno em caixa alta e roxo ("BEM-VINDO", "WORKSPACE"). */
export const Eyebrow = styled.span`
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.primary};
`;

/** Etiqueta arredondada ("Teams", "Aniversário"). */
export const Tag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${({ theme }) => theme.colors.primarySoft};
  color: ${({ theme }) => theme.colors.primary};
`;

export const ErrorText = styled.p`
  color: ${({ theme }) => theme.colors.danger};
  margin: 0;
  white-space: pre-line;
  font-size: 0.9rem;
`;

export const Muted = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
  margin: 0;
`;

export const PageHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: end;
  gap: 12px;
  margin-bottom: 24px;

  h1 {
    margin: 0;
    font-size: 1.6rem;
    font-weight: 800;
  }
`;

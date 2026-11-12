import styled, { css } from "styled-components";

/** Peças das telas da plataforma (empresas e usuários), no espírito do admin do Karbx. */

export const Stack = styled.div`
  display: grid;
  gap: 16px;
`;

/** Linhas de uma tabela "em cartões": cada item é um bloco, e quebra bem no celular. */
export const Rows = styled.ul`
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Row = styled.li<{ $clickable?: boolean; $muted?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  padding: 12px 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 10px;
  background: ${({ theme }) => theme.colors.surfaceRaised};
  opacity: ${({ $muted }) => ($muted ? 0.65 : 1)};

  ${({ $clickable, theme }) =>
    $clickable &&
    css`
      cursor: pointer;
      &:hover,
      &:focus-visible {
        border-color: ${theme.colors.primary};
      }
    `}
`;

/** Avatar quadrado (empresa) ou redondo (pessoa) com as iniciais. */
export const Avatar = styled.span<{ $round?: boolean }>`
  display: grid;
  flex: none;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: ${({ $round }) => ($round ? "50%" : "10px")};
  background: ${({ theme }) => theme.colors.primarySoft};
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.8rem;
  font-weight: 700;
`;

/** Nome + linha de detalhe. `min-width: 0` deixa o texto quebrar em vez de estourar. */
export const Identity = styled.div`
  display: grid;
  flex: 1 1 220px;
  min-width: 0;
  overflow-wrap: anywhere;

  small {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const Badges = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

type Tone = "green" | "yellow" | "red" | "violet" | "gray";

export const Badge = styled.span<{ $tone: Tone }>`
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  ${({ $tone, theme }) => {
    const tones: Record<Tone, [string, string]> = {
      green: ["#e3f4ec", theme.colors.success],
      yellow: [theme.colors.accentSoft, theme.colors.onAccent],
      red: ["#fbe7e5", theme.colors.danger],
      violet: [theme.colors.primarySoft, theme.colors.primary],
      gray: [theme.colors.surface, theme.colors.textMuted],
    };
    const [background, color] = tones[$tone];
    return css`
      background: ${background};
      color: ${color};
      border: 1px solid ${$tone === "gray" ? theme.colors.borderStrong : "transparent"};
    `;
  }}
`;

export const Counts = styled.div`
  display: flex;
  gap: 16px;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};

  strong {
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

/** Botão de texto pequeno para as ações de cada linha. */
export const LinkButton = styled.button<{ $danger?: boolean }>`
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: ${({ $danger, theme }) => ($danger ? theme.colors.danger : theme.colors.primary)};
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.surface};
  }

  &:disabled {
    color: ${({ theme }) => theme.colors.textMuted};
    cursor: not-allowed;
  }
`;

/** Campos lado a lado no desktop; um embaixo do outro no celular. */
export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px 16px;
`;

export const Form = styled.form`
  display: grid;
  gap: 16px;
`;

export const Metrics = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
`;

export const Metric = styled.div`
  display: grid;
  gap: 2px;
  padding: 14px 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 10px;
  background: ${({ theme }) => theme.colors.surface};

  span {
    font-size: 0.8rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }

  strong {
    font-size: 1.4rem;
  }
`;

export const DangerZone = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.danger};
  border-radius: 10px;

  p {
    margin: 2px 0 0;
    font-size: 0.85rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const BackLink = styled.span`
  font-size: 0.85rem;

  a {
    text-decoration: none;
    font-weight: 600;
  }
`;

/** Checkbox + texto na mesma linha (o Field deixa todo input com 100% de largura). */
export const CheckField = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;

  input {
    width: auto;
  }
`;

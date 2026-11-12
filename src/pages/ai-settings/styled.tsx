import styled, { css } from "styled-components";

export const Layout = styled.form`
  display: grid;
  gap: 16px;
  max-width: 820px;
`;

export const Fields = styled.div`
  display: grid;
  gap: 16px;
`;

/** Pílula de situação: verde (ligada), amarelo (sem chave ou com erro), cinza (desligada). */
export const Status = styled.span<{ $tone: "ok" | "warn" | "off" }>`
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;

  ${({ $tone, theme }) =>
    $tone === "ok" &&
    css`
      background: ${theme.colors.success}1a;
      color: ${theme.colors.success};
    `}
  ${({ $tone, theme }) =>
    $tone === "warn" &&
    css`
      background: ${theme.colors.accentSoft};
      color: ${theme.colors.onAccent};
      border: 1px solid ${theme.colors.accentBorder};
    `}
  ${({ $tone, theme }) =>
    $tone === "off" &&
    css`
      background: ${theme.colors.surfaceRaised};
      color: ${theme.colors.textMuted};
      border: 1px solid ${theme.colors.borderStrong};
    `}
`;

export const Facts = styled.dl`
  display: grid;
  gap: 12px;
  margin: 0 0 16px;

  dt {
    font-size: 0.8rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }

  dd {
    margin: 2px 0 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  code {
    padding: 2px 8px;
    border-radius: 6px;
    background: ${({ theme }) => theme.colors.primarySoft};
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 600;
  }
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;

  p {
    font-size: 0.85rem;
  }
`;

export const TestResult = styled.div<{ $ok: boolean }>`
  margin-top: 16px;
  padding: 12px 16px;
  border-radius: 10px;
  border: 1px solid ${({ $ok, theme }) => ($ok ? theme.colors.border : `${theme.colors.danger}55`)};
  background: ${({ theme }) => theme.colors.surfaceRaised};

  strong {
    font-size: 0.85rem;
    color: ${({ $ok, theme }) => ($ok ? theme.colors.textMuted : theme.colors.danger)};
  }

  p {
    margin: 6px 0 0;
    font-size: 1rem;
    white-space: pre-line; /* mostra as quebras de linha da mensagem longa */
  }
`;

/** Checkbox com título e explicação ao lado. */
export const Toggle = styled.label`
  display: flex;
  align-items: start;
  gap: 10px;
  cursor: pointer;

  input {
    width: 18px;
    height: 18px;
    margin-top: 2px;
    accent-color: ${({ theme }) => theme.colors.primary};
  }

  span {
    display: grid;
    gap: 2px;
  }

  small {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const Label = styled.span`
  display: block;
  margin-bottom: 8px;
  font-size: 0.85rem;
  font-weight: 500;
`;

export const Tones = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 0 12px;
  padding: 0;

  li {
    list-style: none;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 6px 4px 12px;
    border-radius: 999px;
    font-size: 0.85rem;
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
    padding: 0 6px;
    cursor: pointer;
  }
`;

export const AddTone = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;

  input {
    flex: 1 1 200px;
    min-width: 0;
    padding: 9px 12px;
    border-radius: 8px;
    border: 1px solid ${({ theme }) => theme.colors.borderStrong};
    background: ${({ theme }) => theme.colors.inputBackground};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const SaveBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

export const Notice = styled.span`
  color: ${({ theme }) => theme.colors.success};
  font-weight: 600;
  font-size: 0.9rem;
`;

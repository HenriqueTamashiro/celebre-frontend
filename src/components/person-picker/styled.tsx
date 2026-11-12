import styled from "styled-components";

export const Container = styled.div`
  display: grid;
  gap: 8px;
`;

export const Count = styled.small`
  color: ${({ theme }) => theme.colors.textMuted};
`;

/** Lista com altura limitada: rola por dentro, sem empurrar o resto do formulário. */
export const Results = styled.ul`
  display: grid;
  gap: 2px;
  max-height: 320px;
  margin: 0;
  padding: 4px;
  overflow-y: auto;
  list-style: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius};
  background: ${({ theme }) => theme.colors.surface};

  button {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 8px 10px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: transparent;
    color: ${({ theme }) => theme.colors.text};
    text-align: left;
    cursor: pointer;
  }

  button:hover,
  button:focus-visible {
    background: ${({ theme }) => theme.colors.surfaceRaised};
    border-color: ${({ theme }) => theme.colors.borderStrong};
  }

  button[data-selected="true"] {
    background: ${({ theme }) => theme.colors.primarySoft};
    border-color: ${({ theme }) => theme.colors.primary};
  }

  /* Nome em cima, e-mail embaixo; min-width: 0 deixa o texto quebrar em telas estreitas. */
  button > span {
    display: grid;
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  small {
    font-size: 0.8rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const Avatar = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.accentSoft};
  color: ${({ theme }) => theme.colors.onAccent};
  font-size: 0.75rem;
  font-weight: 700;
`;

export const Check = styled.span`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 700;
`;

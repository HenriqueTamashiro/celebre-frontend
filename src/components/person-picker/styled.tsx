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

  small {
    font-size: 0.8rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

/**
 * Nome em cima, e-mail embaixo. É um componente próprio (e não "button > span") para a regra
 * não pegar também o Avatar, que é outro <span> dentro do botão.
 * `min-width: 0` deixa o texto quebrar em telas estreitas, em vez de estourar a linha.
 */
export const Info = styled.span`
  display: grid;
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
`;

/** Círculo fixo de 36px: `flex: none` impede o flexbox de esticá-lo ou espremê-lo. */
export const Avatar = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  overflow: hidden;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.accentSoft};
  color: ${({ theme }) => theme.colors.onAccent};
  font-size: 0.75rem;
  font-weight: 700;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover; /* preenche o círculo sem distorcer a foto */
  }
`;

export const Check = styled.span`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 700;
`;

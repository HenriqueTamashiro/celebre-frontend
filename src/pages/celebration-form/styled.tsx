import styled from "styled-components";

export const Form = styled.form`
  display: grid;
  gap: 16px;
  max-width: 560px;
`;

export const DateRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
`;

export const Actions = styled.div`
  display: flex;
  gap: 12px;
`;

/** Botão com cara de link, dentro do texto de ajuda ("Voltar ao automático"). */
export const LinkButton = styled.button`
  border: 0;
  padding: 0;
  background: none;
  font: inherit;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: underline;
  cursor: pointer;
`;

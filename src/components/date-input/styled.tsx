import styled from "styled-components";

export const Wrapper = styled.span<{ $invalid?: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;

  input[type="text"] {
    width: 100%;
    min-width: 0;
    padding: 8px 36px 8px 10px;
    border-radius: 8px;
    border: 1px solid ${({ theme, $invalid }) => ($invalid ? theme.colors.danger : theme.colors.borderStrong)};
    background: ${({ theme }) => theme.colors.inputBackground};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
    font-variant-numeric: tabular-nums;
  }

  button {
    position: absolute;
    right: 4px;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: ${({ theme }) => theme.colors.textMuted};
    cursor: pointer;

    &:hover:not(:disabled) {
      color: ${({ theme }) => theme.colors.primary};
      background: ${({ theme }) => theme.colors.primarySoft};
    }
  }

  /* O <input type="date"> só serve para abrir o calendário: fica invisível, embaixo do botão. */
  input[type="date"] {
    position: absolute;
    right: 4px;
    bottom: 0;
    width: 28px;
    height: 0;
    padding: 0;
    border: 0;
    opacity: 0;
    pointer-events: none;
  }
`;

import styled from "styled-components";

export const Container = styled.div`
  display: grid;
  gap: 8px;
`;

export const Results = styled.ul`
  display: grid;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;

  button {
    display: grid;
    gap: 2px;
    width: 100%;
    padding: 8px 12px;
    border: 1px solid ${({ theme }) => theme.colors.borderStrong};
    border-radius: 8px;
    background: ${({ theme }) => theme.colors.surfaceRaised};
    color: ${({ theme }) => theme.colors.text};
    text-align: left;
    cursor: pointer;
    overflow-wrap: anywhere;
  }

  button:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  span {
    font-size: 0.8rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

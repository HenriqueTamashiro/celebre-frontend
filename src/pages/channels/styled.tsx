import styled from "styled-components";

export const HowTo = styled.p`
  margin: 0 0 20px;
  padding: 12px 16px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.accentBorder};
  background: ${({ theme }) => theme.colors.accentSoft};
  color: ${({ theme }) => theme.colors.textMuted};

  code {
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 600;
  }
`;

export const List = styled.ul`
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;

  li {
    list-style: none;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 10px;
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }
`;

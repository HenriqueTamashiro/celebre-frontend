import styled from "styled-components";

export const Section = styled.div`
  display: grid;
  gap: 16px;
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
    overflow-wrap: anywhere;
  }
`;

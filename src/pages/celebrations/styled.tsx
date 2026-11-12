import styled from "styled-components";

export const Filters = styled.div`
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 12px;
  margin-bottom: 20px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

export const List = styled.ul`
  display: grid;
  margin: 0;
  padding: 0;
`;

export const HeaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

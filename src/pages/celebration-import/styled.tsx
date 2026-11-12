import styled, { css } from "styled-components";
import type { ImportRowStatus } from "../../services/celebrations";

export const Section = styled.div`
  display: grid;
  gap: 16px;

  h2 {
    margin: 0 0 8px;
    font-size: 1.1rem;
  }
`;

export const Picker = styled.label`
  display: grid;
  gap: 8px;
  font-weight: 500;

  input {
    max-width: 100%;
  }
`;

export const Summary = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  margin-bottom: 12px;
  color: ${({ theme }) => theme.colors.textMuted};

  strong {
    color: ${({ theme }) => theme.colors.text};
  }
`;

/** A tabela rola sozinha no celular, sem empurrar a página para os lados. */
export const TableWrapper = styled.div`
  overflow-x: auto;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;

  th,
  td {
    padding: 8px 10px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.borderStrong};
    text-align: left;
    vertical-align: top;
  }

  th {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const Status = styled.span<{ $status: ImportRowStatus }>`
  font-weight: 600;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.primary};

  ${({ $status, theme }) =>
    $status === "error" &&
    css`
      color: ${theme.colors.danger};
    `}
  ${({ $status, theme }) =>
    $status === "duplicate" &&
    css`
      color: ${theme.colors.textMuted};
    `}
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
`;

export const Instructions = styled.details`
  summary {
    font-weight: 700;
    cursor: pointer;
  }

  h3 {
    margin: 20px 0 8px;
    font-size: 1rem;
  }

  ol,
  ul {
    display: grid;
    gap: 6px;
    margin: 0;
    padding-left: 20px;
    color: ${({ theme }) => theme.colors.textMuted};
  }

  strong {
    color: ${({ theme }) => theme.colors.text};
  }

  code {
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 600;
  }
`;

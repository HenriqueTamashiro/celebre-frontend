import styled, { css } from "styled-components";
import type { SyncRowStatus } from "../../services/directory-sync";

export const HeaderActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const Stack = styled.div`
  display: grid;
  gap: 16px;
`;

export const FieldsHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
  margin-bottom: 12px;

  p {
    font-size: 0.85rem;
  }
`;

export const FieldChips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
`;

export const FieldChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 4px 3px 10px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.primarySoft};
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.85rem;

  button {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    padding: 0 4px;
  }

  button:first-child {
    font-weight: 600;
  }

  button:last-child {
    font-size: 1.1rem;
    line-height: 1;
  }

  small {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const AddField = styled.form`
  display: grid;
  grid-template-columns: minmax(0, 260px) 130px auto;
  /* start: as colunas ficam do tamanho delas; o botão não estica até o fim da linha. */
  justify-content: start;
  gap: 8px;
  margin-bottom: 4px;

  input,
  select {
    padding: 9px 12px;
    border-radius: 8px;
    border: 1px solid ${({ theme }) => theme.colors.borderStrong};
    background: ${({ theme }) => theme.colors.inputBackground};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
  }

  @media (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Search = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;

  input {
    width: min(100%, 400px);
    padding: 10px 14px;
    border-radius: 10px;
    border: 1px solid ${({ theme }) => theme.colors.borderStrong};
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    font: inherit;
  }
`;

/** A tabela rola sozinha para os lados no celular, sem empurrar a página. */
export const TableCard = styled.section`
  overflow-x: auto;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius};
  box-shadow: ${({ theme }) => theme.shadow};
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;

  th,
  td {
    padding: 6px 8px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    text-align: left;
    vertical-align: middle;
  }

  th {
    padding: 12px 10px;
    font-weight: 700;
    white-space: nowrap;
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }

  td:first-child {
    min-width: 200px;
  }

  /* A coluna Nome fica parada ao rolar a tabela para o lado (no celular, ela não cabe inteira). */
  th:first-child,
  td:first-child {
    position: sticky;
    left: 0;
    z-index: 1;
  }

  td:first-child {
    background: ${({ theme }) => theme.colors.surface};
  }

  @media (max-width: 640px) {
    td:first-child {
      min-width: 160px;
      max-width: 180px;
    }
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  tbody tr:hover {
    background: ${({ theme }) => theme.colors.surfaceRaised};
  }
`;

/** Parece texto até receber o foco; aí vira campo. */
export const CellInput = styled.input`
  width: 100%;
  min-width: 120px;
  padding: 7px 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  font: inherit;

  &:hover {
    border-color: ${({ theme }) => theme.colors.border};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.inputBackground};
  }
`;

export const DateCell = styled.div`
  width: 150px;

  input[type="text"] {
    border-color: transparent;
    background: transparent;
  }

  input[type="text"]:hover {
    border-color: ${({ theme }) => theme.colors.border};
  }

  input[type="text"]:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.inputBackground};
  }

  input[aria-invalid="true"] {
    border-color: ${({ theme }) => theme.colors.danger} !important;
  }
`;

export const NameCell = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

/** "@" ao lado do nome: a pessoa está vinculada à Microsoft e será @mencionada. */
export const LinkedBadge = styled.span`
  flex: none;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  font-size: 0.7rem;
  font-weight: 700;
  background: ${({ theme }) => theme.colors.primarySoft};
  color: ${({ theme }) => theme.colors.primary};
`;

export const IconButton = styled.button`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: ${({ theme }) => theme.colors.textMuted};
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.danger};
    background: ${({ theme }) => theme.colors.danger}12;
  }
`;

export const Empty = styled.p`
  margin: 0;
  padding: 24px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const SyncActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  gap: 16px 32px;
`;

export const SyncPreview = styled.div`
  display: grid;
  gap: 12px;
  justify-items: start;
  margin-top: 16px;
`;

/** Aviso amarelo: a sincronização veio incompleta por falta de permissão. */
export const LimitedNotice = styled.p`
  margin: 0;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.colors.accentBorder};
  background: ${({ theme }) => theme.colors.accentSoft};
  font-size: 0.88rem;

  code {
    font-weight: 700;
  }
`;

export const SyncList = styled.ul`
  width: 100%;
  max-height: 320px;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 10px;

  li {
    display: grid;
    grid-template-columns: minmax(140px, 1fr) auto minmax(0, 2fr);
    align-items: center;
    gap: 4px 12px;
    padding: 8px 12px;
    font-size: 0.88rem;
  }

  li + li {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }

  li span:last-child {
    color: ${({ theme }) => theme.colors.textMuted};
  }

  @media (max-width: 640px) {
    li {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

export const SyncStatus = styled.span<{ $status: SyncRowStatus }>`
  font-weight: 600;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.primary};

  ${({ $status, theme }) =>
    $status === "excluded" &&
    css`
      color: ${theme.colors.textMuted};
    `}
`;

/** Lista de backups: data · motivo · quantas pessoas · Restaurar. */
export const BackupList = styled.ul`
  width: 100%;
  max-height: 360px;
  overflow-y: auto;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 10px;

  li {
    display: grid;
    grid-template-columns: 140px minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 4px 12px;
    padding: 8px 12px;
    font-size: 0.88rem;
  }

  li + li {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }

  @media (max-width: 640px) {
    li {
      grid-template-columns: minmax(0, 1fr);
      justify-items: start;
    }
  }
`;

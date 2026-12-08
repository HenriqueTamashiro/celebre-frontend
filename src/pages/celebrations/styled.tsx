import styled, { css } from "styled-components";

/** Lista à esquerda, editor à direita; uma coluna no celular. */
export const Layout = styled.div`
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 24px;
  align-items: start;

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

/**
 * minmax(0, 1fr): a coluna nunca fica mais larga que os 300px do Layout. Sem isso, o grid
 * cresce até o texto mais longo da lista e passa por baixo do editor.
 */
export const Sidebar = styled.nav`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  min-width: 0;
`;

export const SidebarHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;

  h1 {
    margin: 0;
    font-size: 1.6rem;
    font-weight: 800;
  }
`;

export const Group = styled.h2`
  margin: 12px 0 0;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const List = styled.ul`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    min-width: 0;
  }
`;

export const ListItem = styled.button<{ $selected?: boolean }>`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radius};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  text-align: left;
  cursor: pointer;

  strong {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
    font-weight: 600;
  }

  &:hover {
    border-color: ${({ theme }) => theme.colors.borderStrong};
  }

  ${({ $selected, theme }) =>
    $selected &&
    css`
      border-color: ${theme.colors.primary};
      background: ${theme.colors.primarySoft};
    `}
`;

export const EmptyHint = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

/** Emoji pequeno, nome largo, "Ativa" no fim. */
export const TopRow = styled.div`
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr) auto;
  align-items: end;
  gap: 12px;

  > label:last-child {
    padding-bottom: 10px;
  }

  @media (max-width: 640px) {
    grid-template-columns: 90px minmax(0, 1fr);

    > label:last-child {
      grid-column: 1 / -1;
      padding-bottom: 0;
    }
  }
`;

export const RuleSummary = styled.p`
  margin: 10px 0 0;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  a {
    margin-left: auto;
    font-weight: 600;
    font-size: 0.9rem;
  }

  p {
    font-size: 0.85rem;
  }
`;

export const ActionsUpper = styled.div`
  display: flex;

  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px 16px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  a {
    font-weight: 600;
    font-size: 0.9rem;
  }

  p {
    font-size: 0.85rem;
  }
`;

/**
 * Onde fica o formulário. min-width: 0 deixa a coluna encolher no grid; scroll-margin-top
 * desconta a faixa fixa do topo quando o celular rola até aqui.
 */
export const EditorSlot = styled.div`
  min-width: 0;
  scroll-margin-top: 72px;
`;

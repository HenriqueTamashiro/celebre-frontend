import { Link } from "react-router-dom";
import styled, { css } from "styled-components";

/** A partir desta largura, as publicações pendentes ganham uma coluna própria à direita. */
const WIDE = "@media (min-width: 1500px)";
/** Abaixo desta, a lista de celebrações fica em cima e o formulário embaixo. */
const NARROW = "@media (max-width: 960px)";

/**
 * Lista | formulário | pendentes. Sem a terceira coluna, fica com a largura de antes
 * (1056px = 1120px da página − 64px de margem), porque a página agora usa a tela toda.
 */
export const PageLayout = styled.div`
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  max-width: 1056px;

  ${WIDE} {
    grid-template-columns: 300px minmax(0, 1fr) 340px;
    max-width: 1520px;
  }

  ${NARROW} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

/** Coluna da direita (só em telas largas). sticky: acompanha a rolagem do formulário. */
export const SidePanel = styled.aside`
  display: none;

  ${WIDE} {
    display: grid;
    gap: 12px;
    position: sticky;
    top: 24px;
    max-height: calc(100vh - 48px);
    overflow-y: auto;
    padding: 18px;
    border-radius: ${({ theme }) => theme.radius};
    border: 1px solid ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.surface};
  }
`;

/** Botão "Próximas publicações" acima do formulário: só onde não há coluna da direita. */
export const OpenBar = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;

  ${WIDE} {
    display: none;
  }
`;

export const PanelHeader = styled.div`
  display: grid;
  gap: 2px;

  h2 {
    margin: 0;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.primary};
  }

  p {
    font-size: 0.82rem;
  }
`;

export const Items = styled.ul`
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Item = styled.li`
  display: flex;
  align-items: stretch;
  gap: 6px;
  min-width: 0;
`;

/** A linha inteira abre o item (ver e editar a mensagem daquele dia). */
export const ItemButton = styled.button<{ $today?: boolean }>`
  flex: 1;
  min-width: 0;
  display: grid;
  grid-template-columns: 54px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.primarySoft};
  }

  ${({ $today, theme }) =>
    $today &&
    css`
      border-color: ${theme.colors.primary};
    `}
`;

/** "QUI" em cima, "11 dez" embaixo. */
export const When = styled.span`
  display: grid;
  justify-items: center;
  line-height: 1.15;
  font-size: 0.7rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textMuted};

  strong {
    font-size: 0.85rem;
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const Who = styled.span`
  display: grid;
  min-width: 0;

  strong {
    font-weight: 600;
    font-size: 0.9rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  small {
    font-size: 0.78rem;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

/** Atalho "Ver na agenda": abre a Agenda já naquele dia, com o item aberto. */
export const AgendaLink = styled(Link)`
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textMuted};
  text-decoration: none;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const Empty = styled.p`
  margin: 0;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

/** "‹ Voltar à lista" dentro da janela (celular e telas médias). */
export const Back = styled.button`
  justify-self: start;
  margin-bottom: 12px;
  padding: 0;
  border: none;
  background: none;
  color: ${({ theme }) => theme.colors.primary};
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
`;

import styled from "styled-components";

const MOBILE = "@media (max-width: 860px)";

export const Shell = styled.div`
  min-height: 100svh;
  display: grid;
  grid-template-columns: 220px 1fr;

  ${MOBILE} {
    grid-template-columns: 1fr;
  }
`;

export const Sidebar = styled.aside`
  background: ${({ theme }) => theme.colors.sidebar};
  color: ${({ theme }) => theme.colors.textOnDark};
  padding: 28px 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 28px;
  position: sticky;
  top: 0;
  height: 100svh;

  > a {
    align-self: center;
    text-decoration: none;
  }

  ${MOBILE} {
    position: static;
    height: auto;
    flex-direction: row;
    align-items: center;
    padding: 12px 16px;
    gap: 16px;
    overflow-x: auto;
  }
`;

export const Nav = styled.nav`
  display: grid;
  gap: 4px;
  flex: 1;
  align-content: start;

  a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 8px;
    color: ${({ theme }) => theme.colors.textOnDark};
    text-decoration: none;
    font-size: 0.88rem;
    font-weight: 500;
  }

  a:hover {
    background: ${({ theme }) => theme.colors.sidebarActive}88;
  }

  /* NavLink adiciona a classe "active" na rota atual */
  a.active {
    background: ${({ theme }) => theme.colors.sidebarActive};
    font-weight: 600;
  }

  ${MOBILE} {
    display: flex;
    flex: 1;

    a {
      white-space: nowrap;
    }
  }
`;

export const NavLabel = styled.span`
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textOnDarkMuted};
  padding: 0 12px 6px;

  ${MOBILE} {
    display: none;
  }
`;

export const HelpCard = styled.div`
  display: grid;
  gap: 4px;
  padding: 14px;
  border-radius: 10px;
  background: ${({ theme }) => theme.colors.sidebarActive};
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textOnDarkMuted};

  strong {
    color: ${({ theme }) => theme.colors.textOnDark};
    font-size: 0.85rem;
  }

  a {
    color: ${({ theme }) => theme.colors.accent};
  }

  ${MOBILE} {
    display: none;
  }
`;

export const Content = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

export const TopBar = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 14px 32px;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  ${MOBILE} {
    padding: 12px 16px;
  }
`;

export const Breadcrumb = styled.div`
  font-size: 0.82rem;
  color: ${({ theme }) => theme.colors.textMuted};

  strong {
    color: ${({ theme }) => theme.colors.text};
    font-weight: 600;
  }
`;

export const User = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.85rem;
  font-weight: 600;

  /* No celular fica só o avatar com as iniciais */
  @media (max-width: 640px) {
    > span:first-child {
      display: none;
    }
  }
`;

export const Avatar = styled.span`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 0.72rem;
  font-weight: 700;
  background: ${({ theme }) => theme.colors.accentSoft};
  color: ${({ theme }) => theme.colors.primary};
`;

export const IconButton = styled.button`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textMuted};
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

/** `$wide`: páginas que aproveitam a tela toda (a Agenda, com o calendário redimensionável). */
export const Main = styled.main<{ $wide?: boolean }>`
  width: 100%;
  max-width: ${({ $wide }) => ($wide ? "none" : "1120px")};
  padding: 32px;

  ${MOBILE} {
    padding: 24px 16px;
  }
`;

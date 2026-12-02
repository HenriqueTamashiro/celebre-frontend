import styled from "styled-components";

const MOBILE = "@media (max-width: 860px)";

export const Container = styled.div`
  min-height: 100svh;
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1fr);
  background: ${({ theme }) => theme.colors.surface};

  ${MOBILE} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

/** Painel roxo com os círculos decorativos (pseudo-elementos ::before e ::after). */
export const Showcase = styled.aside`
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 48px;
  padding: 48px;
  background: ${({ theme }) => theme.colors.sidebar};
  color: ${({ theme }) => theme.colors.textOnDark};

  > * {
    position: relative; /* fica acima dos círculos */
    z-index: 1;
  }

  /* Círculo roxo escuro no canto superior direito */
  &::before {
    content: "";
    position: absolute;
    width: 320px;
    height: 320px;
    border-radius: 50%;
    top: 30px;
    right: -90px;
    background: ${({ theme }) => theme.colors.sidebarActive};
  }

  /* Círculo amarelo no canto inferior direito */
  &::after {
    content: "";
    position: absolute;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    bottom: -40px;
    right: -60px;
    background: ${({ theme }) => theme.colors.accent};
  }

  ${MOBILE} {
    display: none;
  }
`;

export const Pitch = styled.div`
  margin-top: 24px;

  h1 {
    margin: 0 0 16px;
    font-size: 2.1rem;
    line-height: 1.2;
    font-weight: 800;
    color: #fff;
    max-width: 12ch;
  }

  p {
    margin: 0;
    max-width: 38ch;
    color: ${({ theme }) => theme.colors.textOnDarkMuted};
  }
`;

export const Quote = styled.figure`
  margin: auto 0 0;
  max-width: 380px;
  padding: 18px 20px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.sidebarActive};
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);

  p {
    margin: 0 0 8px;
    color: #fff;
    font-weight: 500;
  }

  small {
    color: ${({ theme }) => theme.colors.textOnDarkMuted};
    font-size: 0.75rem;
  }
`;

export const Footer = styled.footer`
  font-size: 0.78rem;
  color: ${({ theme }) => theme.colors.textOnDark};
`;

export const FormSide = styled.main`
  display: grid;
  place-items: center;
  padding: 48px 24px;
`;

export const Form = styled.form`
  width: min(100%, 400px);
  display: grid;
  gap: 18px;

  h2 {
    margin: 6px 0 4px;
    font-size: 1.75rem;
    font-weight: 800;
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const Notice = styled.p`
  padding: 10px 14px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.accentSoft};
  border: 1px solid ${({ theme }) => theme.colors.accentBorder};
  font-size: 0.85rem;
`;

export const Legal = styled.small`
  margin-top: 24px;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

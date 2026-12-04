import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html,
  body,
  #root {
    margin: 0;
    min-height: 100svh;
  }

  body {
    font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    font-size: 15px;
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  a {
    color: ${({ theme }) => theme.colors.primary};
  }

  button,
  input,
  select,
  textarea {
    font: inherit;
  }

  /*
   * Caixas de texto esticam só para baixo: puxar para o lado fazia a caixa passar da
   * janela/painel onde está. Para ter mais largura, aumente a janela (ex.: a da Agenda).
   */
  textarea {
    resize: vertical;
    max-width: 100%;
  }

  h1,
  h2,
  h3 {
    letter-spacing: -0.01em;
  }

  /* Contorno visível ao navegar pelo teclado (acessibilidade). */
  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`;

/**
 * Tema do Celebre: fundo claro, roxo profundo na navegação e amarelo nos destaques.
 * Os componentes leem as cores via `theme.colors.*` — trocar o visual é mexer só aqui.
 */
export const celebreTheme = {
  name: "celebre",
  colors: {
    /* Fundos */
    background: "#f7f5f2",
    surface: "#ffffff",
    surfaceRaised: "#faf8f6",
    inputBackground: "#ffffff",

    /* Bordas */
    border: "#ece7e1",
    borderStrong: "#ddd6ce",

    /* Texto */
    text: "#1f1a24",
    textMuted: "#6f6875",
    textOnDark: "#f3e9f6",
    textOnDarkMuted: "#c9b5d1",

    /* Roxo (marca, navegação, links) */
    primary: "#4a1259",
    primaryHover: "#5f1a71",
    primarySoft: "#f4e9f6",
    sidebar: "#3b0a47",
    sidebarActive: "#2a0634",

    /* Amarelo (ações principais e destaques) */
    accent: "#f9d23c",
    accentHover: "#f2c51a",
    accentSoft: "#fdf3c4",
    accentBorder: "#f3dc7c",
    onAccent: "#2a0634",

    /* Estados */
    danger: "#c0392b",
    success: "#1f8a5b",

    /* Fundo do avatar por tipo de data */
    birthday: "#fdeeb0",
    workAnniversary: "#f4e9f6",
    custom: "#e3edff",
  },
  radius: "12px",
  shadow: "0 1px 2px rgba(31, 26, 36, 0.04), 0 4px 16px rgba(31, 26, 36, 0.04)",
};

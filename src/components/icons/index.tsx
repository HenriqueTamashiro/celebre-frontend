/**
 * Ícones de linha simples (SVG inline), no estilo do mockup. `currentColor` faz o ícone
 * herdar a cor do texto ao redor — o mesmo ícone serve no menu escuro e na área clara.
 */
const base = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const GridIcon = () => (
  <svg {...base}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);

export const CalendarIcon = () => (
  <svg {...base}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </svg>
);

export const ChatIcon = () => (
  <svg {...base}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
  </svg>
);

export const SparkleIcon = () => (
  <svg {...base}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
  </svg>
);

export const LogoutIcon = () => (
  <svg {...base}>
    <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4" />
  </svg>
);

export const PeopleIcon = () => (
  <svg {...base}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    <path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5c1.8.8 3 2.6 3 4.8" />
  </svg>
);

export const PartyIcon = () => (
  <svg {...base}>
    <path d="M4 20l4.5-12L16 15.5 4 20Z" />
    <path d="M14 4v2M19 9h2M17.5 5.5l-1.5 1.5M12 9c1-1.5 1-3 0-4M15 12c1.5-1 3-1 4 0" />
  </svg>
);

export const MegaphoneIcon = () => (
  <svg {...base}>
    <path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1Z" />
    <path d="M17 9a4 4 0 0 1 0 6M8 15l1.5 5" />
  </svg>
);

export const TrashIcon = () => (
  <svg {...base}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
);

export const BuildingIcon = () => (
  <svg {...base}>
    <rect x="4" y="3" width="16" height="18" rx="1.5" />
    <path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3" />
  </svg>
);

/** Três linhas: abre o menu no celular. */
export const MenuIcon = () => (
  <svg {...base} width={22} height={22}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

/** X: fecha o menu no celular. */
export const CloseIcon = () => (
  <svg {...base} width={22} height={22}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useApiResource } from "../../hooks/useApiResource";
import { getProfile } from "../../services/auth";
import { clearSession } from "../../services/session";
import { initials } from "../../utils/celebration-format";
import BrandLogo from "../brand-logo";
import {
  BuildingIcon,
  CalendarIcon,
  ChatIcon,
  GridIcon,
  LogoutIcon,
  MegaphoneIcon,
  PartyIcon,
  PeopleIcon,
  SparkleIcon,
} from "../icons";
import type { LayoutContext } from "./context";
import * as Style from "./styled";

const NAV_ITEMS = [
  { to: "/", label: "Visão geral", icon: <GridIcon />, end: true },
  { to: "/agenda", label: "Agenda", icon: <CalendarIcon />, end: false },
  { to: "/celebracoes", label: "Celebrações", icon: <PartyIcon />, end: false },
  { to: "/anuncios", label: "Anúncios", icon: <MegaphoneIcon />, end: false },
  { to: "/funcionarios", label: "Funcionários", icon: <PeopleIcon />, end: false },
  { to: "/canais", label: "Canais do Teams", icon: <ChatIcon />, end: false },
  { to: "/administradores", label: "Administradores", icon: <PeopleIcon />, end: false },
  { to: "/ia", label: "Inteligência artificial", icon: <SparkleIcon />, end: false },
];

/** Só para admins da plataforma (quem opera o Celebre). O backend confere de novo (403). */
const PLATFORM_ITEMS = [
  { to: "/plataforma/empresas", label: "Empresas", icon: <BuildingIcon /> },
  { to: "/plataforma/usuarios", label: "Usuários", icon: <PeopleIcon /> },
];

/** Nome da página para o "Workspace / ..." do topo, a partir da URL atual. */
function pageTitle(pathname: string): string {
  if (pathname === "/") return "Visão geral";
  if (pathname.startsWith("/agenda")) return "Agenda";
  if (pathname.startsWith("/celebracoes")) return "Celebrações";
  if (pathname.startsWith("/anuncios")) return "Anúncios";
  if (pathname === "/funcionarios/importar") return "Importar planilha";
  if (pathname.startsWith("/funcionarios")) return "Funcionários";
  if (pathname.startsWith("/canais")) return "Canais do Teams";
  if (pathname.startsWith("/administradores")) return "Administradores";
  if (pathname.startsWith("/ia")) return "Inteligência artificial";
  if (pathname.startsWith("/plataforma/empresas")) return "Empresas";
  if (pathname.startsWith("/plataforma/usuarios")) return "Usuários";
  return "Página";
}

/**
 * Moldura das páginas logadas: barra lateral (navegação) + barra superior (caminho e usuário)
 * + conteúdo da rota (<Outlet />).
 */
export default function AppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { state } = useApiResource(getProfile);
  const profile = state.status === "success" ? state.data : null;

  function logout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <Style.Shell>
      <Style.Sidebar>
        <Link to="/" aria-label="Ir para a visão geral">
          <BrandLogo size={56} />
        </Link>

        <Style.Nav aria-label="Navegação principal">
          <Style.NavLabel>Workspace</Style.NavLabel>
          {/* `end`: "/" só fica ativo na página inicial, não em todas as rotas */}
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.icon}
              {item.label}
            </NavLink>
          ))}

          {profile?.platformAdmin && (
            <>
              <Style.NavLabel style={{ marginTop: 16 }}>Plataforma</Style.NavLabel>
              {PLATFORM_ITEMS.map((item) => (
                <NavLink key={item.to} to={item.to}>
                  {item.icon}
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </Style.Nav>

        <Style.HelpCard>
          <strong>Precisa de ajuda?</strong>
          <span>
            Veja como <Link to="/canais">conectar um canal do Teams</Link> para os parabéns.
          </span>
        </Style.HelpCard>
      </Style.Sidebar>

      <Style.Content>
        <Style.TopBar>
          <Style.Breadcrumb>
            {pathname.startsWith("/plataforma") ? "Plataforma" : (profile?.organizationName ?? "Workspace")}{" "}
            <span aria-hidden>/</span> <strong>{pageTitle(pathname)}</strong>
          </Style.Breadcrumb>
          <Style.User>
            {profile && <span>{profile.name}</span>}
            <Style.Avatar aria-hidden>{profile ? initials(profile.name) : "…"}</Style.Avatar>
            <Style.IconButton onClick={logout} title="Sair" aria-label="Sair">
              <LogoutIcon />
            </Style.IconButton>
          </Style.User>
        </Style.TopBar>

        <Style.Main $wide={pathname.startsWith("/agenda")}>
          <Outlet context={{ profile } satisfies LayoutContext} />
        </Style.Main>
      </Style.Content>
    </Style.Shell>
  );
}

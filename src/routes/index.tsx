import { Route, Routes } from "react-router-dom";
import AppLayout from "../components/app-layout";
import Admins from "../pages/admins";
import AiSettingsPage from "../pages/ai-settings";
import RequireAuth from "../components/require-auth";
import CelebrationFormPage from "../pages/celebration-form";
import CelebrationImport from "../pages/celebration-import";
import Celebrations from "../pages/celebrations";
import Channels from "../pages/channels";
import Dashboard from "../pages/dashboard";
import Login from "../pages/login";
import NotFound from "../pages/not-found";
import PlatformOrganization from "../pages/platform/organization";
import PlatformOrganizations from "../pages/platform/organizations";
import PlatformUsers from "../pages/platform/users";

/**
 * Rotas aninhadas: <RequireAuth> (exige sessão) envolve <AppLayout> (cabeçalho),
 * que envolve a página da vez. Cada nível renderiza o seguinte no seu <Outlet />.
 *
 *   /login            → Login (pública)
 *   /                 → Painel
 *   /datas            → lista
 *   /datas/nova       → criar
 *   /datas/importar   → importar planilha
 *   /datas/:id        → editar   (":id" = segmento variável, lido com useParams)
 *   /canais           → canais
 *   /administradores  → quem pode entrar no painel
 *   /ia               → configuração da IA que escreve os parabéns
 *   /plataforma/...   → empresas clientes e usuários (só admins da plataforma)
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="datas" element={<Celebrations />} />
          <Route path="datas/nova" element={<CelebrationFormPage />} />
          <Route path="datas/importar" element={<CelebrationImport />} />
          <Route path="datas/:id" element={<CelebrationFormPage />} />
          <Route path="canais" element={<Channels />} />
          <Route path="administradores" element={<Admins />} />
          <Route path="ia" element={<AiSettingsPage />} />
          <Route path="plataforma/empresas" element={<PlatformOrganizations />} />
          <Route path="plataforma/empresas/:id" element={<PlatformOrganization />} />
          <Route path="plataforma/usuarios" element={<PlatformUsers />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}

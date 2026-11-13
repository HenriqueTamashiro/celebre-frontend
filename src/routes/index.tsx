import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../components/app-layout";
import RequireAuth from "../components/require-auth";
import Admins from "../pages/admins";
import Agenda from "../pages/agenda";
import AiSettingsPage from "../pages/ai-settings";
import Celebrations from "../pages/celebrations";
import Channels from "../pages/channels";
import Dashboard from "../pages/dashboard";
import EmployeeImport from "../pages/employee-import";
import Employees from "../pages/employees";
import Login from "../pages/login";
import NotFound from "../pages/not-found";
import Notices from "../pages/notices";
import PlatformOrganization from "../pages/platform/organization";
import PlatformOrganizations from "../pages/platform/organizations";
import PlatformUsers from "../pages/platform/users";

/**
 * Rotas aninhadas: <RequireAuth> (exige sessão) envolve <AppLayout> (menu), que envolve a
 * página da vez. Cada nível renderiza o seguinte no seu <Outlet />.
 *
 *   /login                  → Login (pública)
 *   /                       → Visão geral
 *   /agenda                 → calendário com tudo o que será publicado
 *   /celebracoes            → celebrações (modelos: Aniversário, Anos de empresa…)
 *   /anuncios               → datas fixas e avisos avulsos
 *   /funcionarios           → tabela de funcionários (datas, cargo, colunas extras)
 *   /funcionarios/importar  → importar planilha
 *   /canais                 → canais do Teams
 *   /administradores        → quem pode entrar no painel
 *   /ia                     → configuração da IA que escreve os parabéns
 *   /plataforma/...         → empresas clientes e usuários (só admins da plataforma)
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="agenda" element={<Agenda />} />
          <Route path="celebracoes" element={<Celebrations />} />
          <Route path="anuncios" element={<Notices />} />
          <Route path="funcionarios" element={<Employees />} />
          <Route path="funcionarios/importar" element={<EmployeeImport />} />
          {/* Endereço antigo da lista de datas: leva para a agenda. */}
          <Route path="datas/*" element={<Navigate to="/agenda" replace />} />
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

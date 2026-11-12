import { Navigate, Outlet } from "react-router-dom";
import { getSession } from "../../services/session";

/**
 * Protege as rotas filhas: sem token na sessão, manda para o login.
 * É só conveniência de navegação — a proteção de verdade é o backend recusar
 * requisições sem token válido (HTTP 401).
 */
export default function RequireAuth() {
  return getSession() ? <Outlet /> : <Navigate to="/login" replace />;
}

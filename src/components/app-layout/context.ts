import { useOutletContext } from "react-router-dom";
import type { UserProfile } from "../../services/auth";

/** O que o AppLayout entrega às páginas filhas via <Outlet context>. */
export interface LayoutContext {
  profile: UserProfile | null;
}

/** Atalho para as páginas lerem o usuário logado: `const { profile } = useLayout();` */
export function useLayout(): LayoutContext {
  return useOutletContext<LayoutContext>();
}

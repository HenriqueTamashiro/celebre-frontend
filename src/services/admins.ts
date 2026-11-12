import { apiFetch } from "./api";
import { microsoftTokenHeader } from "./directory";

export interface Admin {
  id: string;
  name: string;
  email: string;
  hasMicrosoftAccount: boolean;
}

export const listAdmins = (signal?: AbortSignal) => apiFetch<Admin[]>("/admins", { signal });

/** Só o ID é enviado: o backend busca o nome e o e-mail na Microsoft. */
export async function addAdmin(aadObjectId: string): Promise<Admin> {
  return apiFetch<Admin>("/admins", {
    method: "POST",
    headers: await microsoftTokenHeader(),
    body: { aadObjectId },
  });
}

export const removeAdmin = (id: string) =>
  apiFetch<void>(`/admins/${encodeURIComponent(id)}`, { method: "DELETE" });

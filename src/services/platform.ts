import { apiFetch } from "./api";

/**
 * Área da plataforma (só admins da plataforma; o backend devolve 403 para os outros).
 * Mesmos formatos de src/modules/platform/platform.service.ts no backend.
 */

export type OrganizationStatus = "PENDING" | "ACTIVE" | "SUSPENDED";

export const STATUS_LABEL: Record<OrganizationStatus, string> = {
  ACTIVE: "Ativa",
  PENDING: "Pendente",
  SUSPENDED: "Suspensa",
};

export interface OrganizationSummary {
  id: string;
  name: string;
  tenantId: string | null;
  status: OrganizationStatus;
  createdAt: string;
  users: number;
  celebrations: number;
  channels: number;
  /** A empresa de quem está logado: não pode ser suspensa nem excluída. */
  isCurrent: boolean;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  organizationId: string;
  organizationName: string;
  active: boolean;
  platformAdmin: boolean;
  hasMicrosoftAccount: boolean;
  hasPassword: boolean;
  /** Ainda não entrou: o primeiro login Microsoft com este e-mail faz o vínculo. */
  invitePending: boolean;
  createdAt: string;
}

export interface OrganizationDetails extends OrganizationSummary {
  people: PlatformUser[];
}

export interface NewOrganization {
  name: string;
  tenantId: string;
  adminName?: string;
  adminEmail?: string;
  adminAadObjectId?: string;
}

export interface NewUser {
  name: string;
  email: string;
  aadObjectId?: string;
}

export type UserChanges = Partial<{
  name: string;
  email: string;
  /** "" desfaz o vínculo com a Microsoft. */
  aadObjectId: string;
  active: boolean;
  platformAdmin: boolean;
}>;

const id = (value: string) => encodeURIComponent(value);

export const listOrganizations = (signal?: AbortSignal) =>
  apiFetch<OrganizationSummary[]>("/platform/organizations", { signal });

export const getOrganization = (organizationId: string, signal?: AbortSignal) =>
  apiFetch<OrganizationDetails>(`/platform/organizations/${id(organizationId)}`, { signal });

export const createOrganization = (input: NewOrganization) =>
  apiFetch<OrganizationSummary>("/platform/organizations", { method: "POST", body: input });

export const updateOrganization = (
  organizationId: string,
  changes: Partial<Pick<OrganizationSummary, "name" | "tenantId" | "status">>,
) =>
  apiFetch<OrganizationSummary>(`/platform/organizations/${id(organizationId)}`, {
    method: "PATCH",
    body: changes,
  });

/** Apaga a empresa e tudo dela. `confirmName` precisa ser o nome exato. */
export const deleteOrganization = (organizationId: string, confirmName: string) =>
  apiFetch<void>(`/platform/organizations/${id(organizationId)}`, {
    method: "DELETE",
    body: { confirmName },
  });

/** Sem `organizationId`: usuários de todas as empresas. */
export const listPlatformUsers = (organizationId?: string, signal?: AbortSignal) =>
  apiFetch<PlatformUser[]>(
    `/platform/users${organizationId ? `?${new URLSearchParams({ organizationId }).toString()}` : ""}`,
    { signal },
  );

export const createPlatformUser = (organizationId: string, input: NewUser) =>
  apiFetch<PlatformUser>(`/platform/organizations/${id(organizationId)}/users`, {
    method: "POST",
    body: input,
  });

export const updatePlatformUser = (userId: string, changes: UserChanges) =>
  apiFetch<PlatformUser>(`/platform/users/${id(userId)}`, { method: "PATCH", body: changes });

export const deletePlatformUser = (userId: string) =>
  apiFetch<void>(`/platform/users/${id(userId)}`, { method: "DELETE" });

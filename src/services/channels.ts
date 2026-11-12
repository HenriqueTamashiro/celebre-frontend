import { apiFetch } from "./api";

export interface AnnouncementChannel {
  id: string;
  displayName: string; // "RH › Geral"
  channelName: string | null;
  teamName: string | null;
  createdAt: string;
}

export const listChannels = (signal?: AbortSignal) =>
  apiFetch<AnnouncementChannel[]>("/channels", { signal });

export const deleteChannel = (id: string) =>
  apiFetch<void>(`/channels/${encodeURIComponent(id)}`, { method: "DELETE" });

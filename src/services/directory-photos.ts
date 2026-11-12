import { apiFetch } from "./api";
import { microsoftTokenHeader } from "./directory";

/** Igual ao MAX_PHOTOS_PER_REQUEST do backend (limite do $batch do Graph). */
const BATCH_SIZE = 20;
/** Espera um instante para juntar os pedidos das linhas que aparecem ao mesmo tempo. */
const BATCH_DELAY_MS = 50;

/**
 * Cache da sessão: id da pessoa → promessa do data URL da foto (ou null, sem foto).
 * Guardar a PROMESSA (não o resultado) evita pedir a mesma foto duas vezes enquanto
 * a primeira resposta ainda não chegou.
 */
const cache = new Map<string, Promise<string | null>>();
let queue: { id: string; resolve: (photo: string | null) => void }[] = [];
let timer: number | undefined;

/**
 * Foto 48x48 de uma pessoa da organização.
 *
 *   30 linhas aparecem na tela → 30 chamadas a loadPhoto()
 *     → depois de 50ms, a fila vira 2 pedidos: GET /directory/photos?ids=(20 ids) e ?ids=(10 ids)
 *     → cada linha recebe a sua foto
 */
export function loadPhoto(id: string): Promise<string | null> {
  let photo = cache.get(id);
  if (!photo) {
    photo = new Promise((resolve) => queue.push({ id, resolve }));
    cache.set(id, photo);
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void flush(), BATCH_DELAY_MS);
  }
  return photo;
}

async function flush(): Promise<void> {
  const pending = queue;
  queue = [];
  for (let start = 0; start < pending.length; start += BATCH_SIZE) {
    const batch = pending.slice(start, start + BATCH_SIZE);
    const ids = batch.map((item) => item.id);
    try {
      const photos = await apiFetch<Record<string, string | null>>(
        `/directory/photos?${new URLSearchParams({ ids: ids.join(",") }).toString()}`,
        { headers: await microsoftTokenHeader() },
      );
      batch.forEach((item) => item.resolve(photos[item.id] ?? null));
    } catch {
      // Foto é enfeite: na falha, ficam as iniciais. Sai do cache para tentar de novo depois.
      batch.forEach((item) => {
        cache.delete(item.id);
        item.resolve(null);
      });
    }
  }
}

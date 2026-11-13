import type { AiSettings, GreetingLength } from "../services/ai-settings";

/**
 * O estilo que a empresa usava antes, quando ele ficava na aba de IA: ponto de partida de
 * uma celebração ou anúncio NOVO. Depois de criado, cada um tem o próprio estilo.
 */
export function companyStyle(ai: AiSettings): { aiLength: GreetingLength; aiTones: string[]; aiInstructions: string | null } {
  const usesDefaultTones =
    ai.tones.length === ai.defaultTones.length && ai.tones.every((tone, index) => tone === ai.defaultTones[index]);
  return {
    aiLength: ai.length,
    aiTones: usesDefaultTones ? [] : ai.tones,
    aiInstructions: ai.instructions.trim() || null,
  };
}

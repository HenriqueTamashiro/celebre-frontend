import type { Celebration, CelebrationInput, CelebrationType } from "../../services/celebrations";

/**
 * Valores do formulário. Tudo é string porque é o que os <input> devolvem;
 * a conversão para número acontece em `toInput`.
 */
export interface FormValues {
  type: CelebrationType;
  personName: string;
  personAadObjectId: string;
  title: string;
  day: string;
  month: string;
  year: string;
  message: string;
  /** Frase principal digitada. Só vale quando `headlineCustom` é true. */
  headline: string;
  /** false = automática: a IA escreve no dia, e o campo só mostra o texto padrão. */
  headlineCustom: boolean;
}

export const EMPTY_FORM: FormValues = {
  type: "BIRTHDAY",
  personName: "",
  personAadObjectId: "",
  title: "",
  day: "",
  month: "",
  year: "",
  message: "",
  headline: "",
  headlineCustom: false,
};

/** Quais campos cada tipo usa. Campos fora da lista ficam escondidos e não são enviados. */
export const FIELDS_BY_TYPE: Record<
  CelebrationType,
  { person: boolean; title: boolean; year: "hidden" | "required" | "optional" }
> = {
  // Aniversário: ano escondido de propósito — idade é dado pessoal e não é necessária.
  BIRTHDAY: { person: true, title: false, year: "hidden" },
  WORK_ANNIVERSARY: { person: true, title: false, year: "required" },
  CUSTOM: { person: false, title: true, year: "optional" },
};

/** Celebration da API → valores do formulário (para editar). `?? ""` troca null por vazio. */
export function fromCelebration(celebration: Celebration): FormValues {
  return {
    type: celebration.type,
    personName: celebration.personName ?? "",
    personAadObjectId: celebration.personAadObjectId ?? "",
    title: celebration.title ?? "",
    day: String(celebration.day),
    month: String(celebration.month),
    year: celebration.year === null ? "" : String(celebration.year),
    message: celebration.message ?? "",
    headline: celebration.headline ?? "",
    headlineCustom: celebration.headline !== null,
  };
}

/**
 * Valores do formulário → corpo do POST/PUT. Só envia os campos do tipo escolhido.
 *
 * Exemplo: { type: "BIRTHDAY", personName: "Maria", day: "15", month: "3", title: "lixo" }
 *        → { type: "BIRTHDAY", personName: "Maria", day: 15, month: 3 }   (title descartado)
 *
 * A validação definitiva é do backend; aqui só evitamos uma ida ao servidor por erro óbvio.
 */
export function toInput(values: FormValues): CelebrationInput {
  const fields = FIELDS_BY_TYPE[values.type];
  const text = (value: string) => value.trim() || undefined;

  return {
    type: values.type,
    personName: fields.person ? text(values.personName) : undefined,
    personAadObjectId: fields.person ? text(values.personAadObjectId) : undefined,
    title: fields.title ? text(values.title) : undefined,
    day: Number(values.day),
    month: Number(values.month),
    year: fields.year !== "hidden" && values.year.trim() ? Number(values.year) : undefined,
    message: text(values.message),
    // Sempre enviada: "" diz ao backend "volte ao automático" (sem o campo, ele manteria a antiga).
    headline: values.headlineCustom ? values.headline.trim() : "",
  };
}

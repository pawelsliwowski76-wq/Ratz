/** Wspólny kształt odpowiedzi akcji formularzy (useActionState). */
export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Wpisane wartości — React czyści formularz po akcji, więc oddajemy je z powrotem */
  values?: Record<string, string>;
  success?: string;
};

export function formValues(formData: FormData, skip: string[] = []): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of formData.entries()) {
    if (k.startsWith("$") || skip.includes(k) || typeof v !== "string") continue;
    out[k] = k in out ? `${out[k]},${v}` : v;
  }
  return out;
}

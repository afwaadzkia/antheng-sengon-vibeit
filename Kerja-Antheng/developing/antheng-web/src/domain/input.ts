export type WholeNumber = { ok: true; value: number } | { ok: false; why: 'empty' | 'not_whole' }

/** Kolom angka dibaca sebagai teks supaya 2,5 atau 1e1 tidak dibulatkan diam-diam. */
export function parseWhole(text: string): WholeNumber {
  const trimmed = text.trim()
  if (!trimmed) return { ok: false, why: 'empty' }
  if (!/^\d{1,4}$/.test(trimmed)) return { ok: false, why: 'not_whole' }
  return { ok: true, value: Number(trimmed) }
}

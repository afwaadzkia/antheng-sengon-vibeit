import { newId } from './id.ts'

const KEY = 'antheng-demo-session'

/** ID tamu simulasi, bertahan saat tab dimuat ulang. Tab baru tanpa opener mendapat ID lain. */
export function guestSession(): string {
  const fresh = `tamu-${newId()}`
  try {
    const known = sessionStorage.getItem(KEY)
    if (known) return known
    sessionStorage.setItem(KEY, fresh)
  } catch {
    // Tanpa sessionStorage, ID hanya berlaku selama halaman ini terbuka.
  }
  return fresh
}

/** randomUUID hanya ada di konteks aman. getRandomValues juga tersedia di alamat jaringan lokal. */
export function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
}

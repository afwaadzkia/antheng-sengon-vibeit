const CHANNEL = 'antheng-demo-v1'

export interface RevisionChannel {
  /** false berarti tab lain harus dipantau dengan membaca ulang berkala. */
  readonly live: boolean
  announce(revision: number): void
  listen(onRevision: (revision: number) => void): () => void
  close(): void
}

/** Kanal hanya membawa nomor revisi. Kode dan data permintaan tetap di penyimpanan. */
export function openRevisionChannel(): RevisionChannel {
  let channel: BroadcastChannel | null = null
  try {
    channel = new BroadcastChannel(CHANNEL)
  } catch {
    // Peramban tanpa BroadcastChannel memakai polling.
  }
  return {
    live: channel !== null,
    announce(revision) {
      try {
        channel?.postMessage({ revision })
      } catch {
        // Data sudah tersimpan. Tab lain membaca ulang saat fokus.
      }
    },
    listen(onRevision) {
      const active = channel
      if (!active) return () => {}
      const handler = (event: MessageEvent) => {
        const revision: unknown = event.data?.revision
        if (typeof revision === 'number') onRevision(revision)
      }
      active.addEventListener('message', handler)
      return () => active.removeEventListener('message', handler)
    },
    close() {
      channel?.close()
      channel = null
    },
  }
}

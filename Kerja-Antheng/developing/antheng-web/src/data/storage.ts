export type StorageProblem =
  /** IndexedDB tidak tersedia atau ditolak peramban. */
  | 'blocked'
  /** Rekaman ada, tetapi isinya tidak bisa dipercaya. */
  | 'corrupt'
  /** Transaksi dibatalkan. Tidak ada yang tersimpan. */
  | 'failed'
  /** Tidak ada kabar selesai maupun gagal. Harus dibaca ulang. */
  | 'unconfirmed'

export class StorageError extends Error {
  readonly problem: StorageProblem
  constructor(problem: StorageProblem, cause?: unknown) {
    super(`Penyimpanan demo: ${problem}`, { cause })
    this.name = 'StorageError'
    this.problem = problem
  }
}

/** Satu rekaman. `update` membaca, memutuskan dan menulis dalam satu transaksi. */
export interface StateStore {
  read(): Promise<unknown>
  update<T>(decide: (raw: unknown) => { write?: unknown; value: T }): Promise<T>
  close(): void
}

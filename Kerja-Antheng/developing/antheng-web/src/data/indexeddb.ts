import { StorageError, type StateStore } from './storage.ts'

const DATABASE = 'antheng-demo'
const STORE = 'state'
const KEY = 'demo-v1'
const PATIENCE_MS = 4000

export function openIndexedDbStore(): StateStore {
  let opening: Promise<IDBDatabase> | null = null

  function open(): Promise<IDBDatabase> {
    opening ??= new Promise<IDBDatabase>((resolve, reject) => {
      const fail = (cause: unknown) => {
        opening = null
        reject(new StorageError('blocked', cause))
      }
      try {
        const request = indexedDB.open(DATABASE, 1)
        request.onupgradeneeded = () => request.result.createObjectStore(STORE)
        request.onerror = () => fail(request.error)
        request.onblocked = () => fail(new Error('Basis data sedang dipakai versi lain'))
        request.onsuccess = () => {
          const db = request.result
          const forget = () => {
            opening = null
          }
          db.onversionchange = () => {
            db.close()
            forget()
          }
          db.onclose = forget
          resolve(db)
        }
      } catch (cause) {
        fail(cause)
      }
    })
    return opening
  }

  async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore, done: (value: T) => void, fail: (cause: unknown) => void) => void) {
    const db = await open()
    return new Promise<T>((resolve, reject) => {
      let result: { value: T } | null = null
      let failure: unknown = null
      let tx: IDBTransaction
      try {
        tx = db.transaction(STORE, mode)
      } catch (cause) {
        opening = null
        reject(new StorageError('failed', cause))
        return
      }
      const timer = setTimeout(() => reject(new StorageError('unconfirmed')), PATIENCE_MS)
      const settle = (finish: () => void) => {
        clearTimeout(timer)
        finish()
      }
      // Berhasil hanya setelah transaksi selesai, bukan saat permintaan put selesai.
      tx.oncomplete = () =>
        settle(() => (result ? resolve(result.value) : reject(new StorageError('failed'))))
      tx.onabort = () =>
        settle(() => reject(failure instanceof StorageError ? failure : new StorageError('failed', failure ?? tx.error)))
      work(
        tx.objectStore(STORE),
        (value) => {
          result = { value }
        },
        (cause) => {
          failure = cause
          tx.abort()
        },
      )
    })
  }

  return {
    read: () =>
      run<unknown>('readonly', (store, done) => {
        const get = store.get(KEY)
        get.onsuccess = () => done(get.result)
      }),
    update: (decide) =>
      run('readwrite', (store, done, fail) => {
        const get = store.get(KEY)
        get.onsuccess = () => {
          try {
            const { write, value } = decide(get.result)
            if (write !== undefined) store.put(write, KEY)
            done(value)
          } catch (cause) {
            fail(cause)
          }
        }
      }),
    close() {
      void opening?.then((db) => db.close()).catch(() => {})
      opening = null
    },
  }
}

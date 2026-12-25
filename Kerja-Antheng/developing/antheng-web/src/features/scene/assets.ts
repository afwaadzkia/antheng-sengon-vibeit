import { parseCatalog, parseManifest, type Catalog, type SceneManifest } from './manifest.ts'

/** Alamat aset demo mengikuti tempat halaman dilayani, termasuk di dalam subfolder. */
export const demoAsset = (path: string): string => new URL(import.meta.env.BASE_URL + path, document.baseURI).href

const CATALOG_URL = demoAsset('katalog.json')
const MANIFEST_URL = demoAsset('scene.json')

/** Jalur di dalam manifest selalu relatif terhadap letak manifest itu sendiri. */
export const besideManifest = (path: string): string => new URL(path, MANIFEST_URL).href

async function json(url: string): Promise<unknown> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  return response.json()
}

export interface SceneAssets {
  /** null berarti gagal dibaca. Daftar area tidak bergantung pada keduanya. */
  catalog: Catalog | null
  manifest: SceneManifest | null
}

export async function loadSceneAssets(): Promise<SceneAssets> {
  const [catalog, manifest] = await Promise.allSettled([
    json(CATALOG_URL).then(parseCatalog),
    json(MANIFEST_URL).then(parseManifest),
  ])
  for (const r of [catalog, manifest]) if (r.status === 'rejected') console.warn('Aset ilustrasi belum terbaca.', r.reason)
  return {
    catalog: catalog.status === 'fulfilled' ? catalog.value : null,
    manifest: manifest.status === 'fulfilled' ? manifest.value : null,
  }
}

/** Pembaca katalog.json dan scene.json. Bentuk yang tidak dikenal ditolak, bukan ditebak. */
export interface SceneManifest {
  model: string
  poster: string
  roofNode: string
  areas: { areaId: string; groupNode: string; hitNode: string }[]
  landmarks: { label: string; node: string }[]
}

export interface Pin {
  node: string
  areaId: string | null
  uv: [number, number]
  world: [number, number, number]
}

export interface CatalogCamera {
  position: [number, number, number]
  target: [number, number, number]
  up: [number, number, number]
  width: number
  height: number
}

export interface CatalogImage {
  id: string
  alt: string
  sources: { src: string; width: number; height: number }[]
}

export interface Catalog {
  poster: { width: number; height: number; pins: Pin[] }
  camera: CatalogCamera
  images: Map<string, CatalogImage>
}

type Json = Record<string, unknown>

function fail(what: string): never {
  throw new Error(`Manifest tidak dikenal: ${what}`)
}
const object = (v: unknown, what: string): Json => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Json) : fail(what))
const list = (v: unknown, what: string): unknown[] => (Array.isArray(v) ? v : fail(what))
const text = (v: unknown, what: string): string => (typeof v === 'string' && v ? v : fail(what))
const size = (v: unknown, what: string): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : fail(what))

/** Hanya jalur relatif di bawah manifest. Skema, garis miring awal dan `..` ditolak. */
function path(v: unknown, what: string): string {
  const value = text(v, what)
  if (/^[a-z][a-z0-9+.-]*:|^[\\/]|\\|(^|\/)\.\.(\/|$)/i.test(value)) fail(`${what} ${value}`)
  return value
}

function numbers<N extends 2 | 3>(v: unknown, count: N, what: string) {
  const values = list(v, what)
  if (values.length !== count || !values.every((n) => typeof n === 'number' && Number.isFinite(n))) fail(what)
  return values as N extends 2 ? [number, number] : [number, number, number]
}

export function parseManifest(raw: unknown): SceneManifest {
  const root = object(raw, 'scene')
  if (root.mode !== 'demo' || root.version !== 10) fail('versi scene')
  return {
    model: path(root.model, 'model'),
    poster: path(root.poster, 'poster'),
    roofNode: text(root.roof_node, 'roof_node'),
    areas: list(root.areas, 'areas').map((v) => {
      const a = object(v, 'area')
      return {
        areaId: text(a.area_id, 'area_id'),
        groupNode: text(a.group_node, 'group_node'),
        hitNode: text(a.hit_node, 'hit_node'),
      }
    }),
    landmarks: list(root.landmarks, 'landmarks').map((v) => {
      const l = object(v, 'landmark')
      if (l.bookable !== false) fail('patokan yang bisa dipesan')
      return { label: text(l.label, 'label'), node: text(l.node, 'node') }
    }),
  }
}

export function parseCatalog(raw: unknown): Catalog {
  const root = object(raw, 'katalog')
  if (root.mode !== 'demo' || root.version !== 10) fail('versi katalog')
  const poster = object(root.poster, 'poster')
  const camera = object(root.camera, 'camera')
  if (camera.projection !== 'orthographic' || poster.origin !== 'top-left') fail('proyeksi')
  return {
    poster: {
      width: size(poster.width, 'lebar poster'),
      height: size(poster.height, 'tinggi poster'),
      pins: list(poster.pins, 'pins').map((v) => {
        const p = object(v, 'pin')
        const uv = numbers(p.uv, 2, 'uv')
        if (uv.some((n) => n < 0 || n > 1)) fail('uv di luar gambar')
        return {
          node: text(p.node, 'node pin'),
          areaId: p.area_id === null ? null : text(p.area_id, 'area pin'),
          uv,
          world: numbers(p.world, 3, 'world'),
        }
      }),
    },
    camera: {
      position: numbers(camera.position, 3, 'posisi kamera'),
      target: numbers(camera.target, 3, 'target kamera'),
      up: numbers(camera.up, 3, 'arah atas kamera'),
      width: size(camera.width, 'lebar kamera'),
      height: size(camera.height, 'tinggi kamera'),
    },
    images: new Map(
      list(root.images, 'images').map((v) => {
        const image = object(v, 'gambar')
        const id = text(image.id, 'id gambar')
        const sources = list(image.sources, 'sources').map((s) => {
          const source = object(s, 'source')
          return {
            src: path(source.src, 'src'),
            width: size(source.width, 'lebar gambar'),
            height: size(source.height, 'tinggi gambar'),
          }
        })
        if (!sources.length) fail(`gambar ${id} tanpa berkas`)
        return [id, { id, alt: text(image.alt, 'alt'), sources }] as const
      }),
    ),
  }
}

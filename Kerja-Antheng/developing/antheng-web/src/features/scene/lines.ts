import { BufferGeometry, EdgesGeometry, Float32BufferAttribute, Mesh, type Object3D, Vector3 } from 'three'

export const PROPS = /^(Pohon|Kendaraan)/

/** Tajuk, kendaraan, bidang pilih dan penutup membuat denah garis sulit dibaca. */
const SKIPPED = /^(Pohon|Kendaraan|HIT_|ROOF_MAIN)/

/** Tepi tajam seluruh bangunan dalam satu geometri, untuk tampilan denah garis. */
export function buildLines(root: Object3D): BufferGeometry {
  const cache = new Map<BufferGeometry, BufferGeometry>()
  const points: number[] = []
  const at = new Vector3()
  const visit = (node: Object3D) => {
    if (SKIPPED.test(node.name)) return
    if (node instanceof Mesh) {
      let edges = cache.get(node.geometry)
      if (!edges) cache.set(node.geometry, (edges = new EdgesGeometry(node.geometry, 40)))
      const position = edges.getAttribute('position')
      for (let i = 0; i < (position?.count ?? 0); i++) {
        at.fromBufferAttribute(position!, i).applyMatrix4(node.matrixWorld)
        points.push(at.x, at.y, at.z)
      }
    }
    for (const child of node.children) visit(child)
  }
  visit(root)
  for (const edges of cache.values()) edges.dispose()
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3))
}

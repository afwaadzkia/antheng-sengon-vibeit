// Dijalankan di server pengembangan oleh scripts/make-line-art.mjs. Tidak ikut dalam build.
import { Color, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, OrthographicCamera, Scene, Vector3, WebGLRenderer } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { buildLines } from '../src/features/scene/lines.ts'

export async function draw(width: number, height: number) {
  const { camera: c } = await (await fetch('/katalog.json')).json()
  const gltf = await new GLTFLoader().loadAsync('/models/antheng-v10b.glb')
  gltf.scene.updateMatrixWorld(true)
  const start = performance.now()
  const geometry = buildLines(gltf.scene)
  const ms = performance.now() - start
  const scene = new Scene()
  const hide = new MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 })
  gltf.scene.traverse((o) => {
    if (/^(Pohon|Kendaraan|HIT_|ROOF_MAIN)/.test(o.name)) o.visible = false
    if (o instanceof Mesh) o.material = hide
  })
  scene.background = new Color('#ffffff')
  scene.add(gltf.scene, new LineSegments(geometry, new LineBasicMaterial({ color: '#33473f', transparent: true, opacity: 0.55 })))
  const camera = new OrthographicCamera(-c.width / 2, c.width / 2, c.height / 2, -c.height / 2, 0.1, 220)
  camera.position.set(...(c.position as [number, number, number]))
  camera.lookAt(new Vector3(...(c.target as [number, number, number])))
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(width * 2, height * 2, false)
  renderer.render(scene, camera)
  return { ms, segments: geometry.getAttribute('position').count / 2, png: renderer.domElement.toDataURL('image/png') }
}

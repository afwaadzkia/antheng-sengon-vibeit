/**
 * Jalur tur dalam koordinat glTF (Y ke atas, meter). Pose tiap perhentian disalin dari kamera
 * render Blender, jadi gambar 3D dan render bertumpuk tepat saat kamera berhenti.
 * Berkas ini tidak bergantung pada Three.js. Mode gambar dan mode 3D memakai angka yang sama.
 */
export type Vec3 = [number, number, number]

export interface Pose {
  position: Vec3
  /** Derajat. 0 menghadap +X, -90 menghadap ke dalam bangunan (-Z). Tidak dibungkus ke ±180. */
  yaw: number
  pitch: number
  /** Sudut pandang tegak untuk bingkai 4:3. */
  fov: number
}

/** Panjang lensa Blender dengan sensor 36 mm pada bingkai 4:3. */
const lens = (mm: number): number => (2 * Math.atan(18 / mm / (4 / 3)) * 180) / Math.PI

const pose = (position: Vec3, yaw: number, pitch: number, mm: number): Pose => ({ position, yaw, pitch, fov: lens(mm) })

export const stopPoses = {
  pintu: pose([5.41, 1.65, 4.51], -141.82, -0.819, 28),
  masuk: pose([0, 1.55, 0.21], -143.606, -2.305, 24),
  teras: pose([-3.3, 1.47, -7.6], 0.449, -0.187, 26),
  kasir: pose([-9.83, 1.38, -5.81], -180, 2.69, 24),
  halaman: pose([-12.79, 1.2, -18.46], -0.341, -6.625, 26),
  'teras-belakang': pose([-12.35, 1.19, -28.28], 0.112, 0.373, 25),
  selasar: pose([-15.752, 0.986, -21], -95.37, 0.791, 32),
  indoor: pose([-21.68, 1.035, -18.38], -96.928, -1.08, 25),
} satisfies Record<string, Pose>

export type StopId = keyof typeof stopPoses
export const stopIds = Object.keys(stopPoses) as StopId[]

type Via = { position: Vec3; yaw: number; pitch: number }
const via = (x: number, y: number, z: number, yaw: number, pitch = -3): Via => ({ position: [x, y, z], yaw, pitch })

/** Titik antara yang mengikuti jalur orang berjalan: lewat celah panel, tangga dan sela tiang. */
const between: Partial<Record<StopId, Via[]>> = {
  teras: [via(-3.7, 1.55, -2.7, -128), via(-5.6, 1.55, -5.4, -82)],
  kasir: [via(-5.2, 1.5, -7.9, -70), via(-7.6, 1.45, -7, -140)],
  halaman: [via(-10, 1.6, -9.2, -110, -8), via(-13.4, 1.5, -11.7, -92, -9), via(-14.6, 1.2, -14.1, -78, -5), via(-13.7, 1.15, -16.5, -46, -6), via(-12.7, 1.15, -17.3, -18, -6)],
  'teras-belakang': [via(-12.2, 1.2, -21, -34), via(-11.3, 1.25, -24.6, -48)],
  selasar: [via(-12.2, 1.2, -26.6, -28), via(-13.3, 1.1, -23.4, -70)],
  indoor: [via(-16.2, 1.1, -22.6, -150), via(-19, 1.12, -22.8, -168), via(-21.2, 1.1, -22, -120)],
}

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n))
const smooth = (n: number): number => {
  const t = clamp01(n)
  return t * t * t * (t * (6 * t - 15) + 10)
}
export const ramp = (n: number, from: number, to: number): number => clamp01((n - from) / (to - from))

/** Bagian awal dan akhir tiap ruas yang dipakai untuk berhenti. */
const HOLD = 0.2
const travel = (local: number): number => smooth(ramp(local, HOLD, 1 - HOLD))

interface Track {
  at: number[]
  nodes: number[][]
}

const tracks: Track[] = stopIds.slice(1).map((id, index) => {
  const from = stopPoses[stopIds[index]!]
  const to = stopPoses[id]
  const list = [from, ...(between[id] ?? []), to]
  const nodes = list.map((n) => [...n.position, n.yaw, n.pitch])
  const at = [0]
  for (let i = 1; i < nodes.length; i++) {
    const [a, b] = [nodes[i - 1]!, nodes[i]!]
    const step = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!) + Math.abs(b[3]! - a[3]!) / 45
    at.push(at[i - 1]! + Math.max(step, 0.01))
  }
  const total = at[at.length - 1]!
  return { nodes, at: at.map((n) => n / total) }
})

/** Hermite dengan kemiringan rata-rata tetangga. Melewati semua titik tanpa sudut patah. */
function sample({ nodes, at }: Track, t: number): number[] {
  let i = 0
  while (i < at.length - 2 && t > at[i + 1]!) i++
  const span = at[i + 1]! - at[i]!
  const u = clamp01((t - at[i]!) / span)
  const slope = (n: number, k: number): number => {
    const a = Math.max(0, n - 1)
    const b = Math.min(nodes.length - 1, n + 1)
    return (nodes[b]![k]! - nodes[a]![k]!) / (at[b]! - at[a]!)
  }
  const [h00, h10, h01, h11] = [2 * u ** 3 - 3 * u ** 2 + 1, u ** 3 - 2 * u ** 2 + u, -2 * u ** 3 + 3 * u ** 2, u ** 3 - u ** 2]
  return nodes[i]!.map((v, k) => h00 * v + h10 * span * slope(i, k) + h01 * nodes[i + 1]![k]! + h11 * span * slope(i + 1, k))
}

/** Perhentian 0 adalah maket. Perhentian n memakai stopIds[n - 1]. */
export const LAST_STOP = stopIds.length
export const nearestStop = (progress: number): number => Math.min(LAST_STOP, Math.max(0, Math.round(progress)))

/** Pose di dalam bangunan untuk progress ≥ 1. */
export function poseAt(progress: number): Pose {
  const p = Math.min(LAST_STOP, Math.max(1, progress))
  const index = Math.min(LAST_STOP - 2, Math.floor(p) - 1)
  const t = travel(p - 1 - index)
  const [x, y, z, yaw, pitch] = sample(tracks[index]!, t) as [number, number, number, number, number]
  const from = stopPoses[stopIds[index]!].fov
  const to = stopPoses[stopIds[index + 1]!].fov
  return { position: [x, y, z], yaw, pitch, fov: from + (to - from) * t }
}

/** 0 saat masih maket, 1 saat kamera sampai di depan pintu. */
export const descent = (progress: number): number => travel(clamp01(progress))

export interface Layer {
  opacity: number
  scale: number
}

/**
 * Render perhentian di atas kanvas. Dalam mode 3D render hanya muncul saat kamera diam.
 * Dalam mode gambar dua render saling berganti sambil mendekat, seperti melangkah maju.
 */
export function stillAt(progress: number, stop: number, live: boolean, still = false): Layer {
  const offset = progress - stop
  const last = stop === LAST_STOP && offset > 0
  if (last) return { opacity: 1, scale: 1 }
  if (live) return { opacity: 1 - ramp(Math.abs(offset), HOLD * 0.45, HOLD * 0.95), scale: 1 }
  // Gambar baru menutup gambar lama, jadi tidak pernah ada celah kosong di antara keduanya.
  const opacity = offset < 0 ? ramp(offset, -0.62, -0.38) : offset < 0.66 ? 1 : 0
  if (still) return { opacity: Math.round(opacity), scale: 1 }
  return { opacity, scale: offset < 0 ? 1 + 0.06 * ramp(-offset, 0, 0.62) : 1 + 0.22 * smooth(ramp(offset, 0.12, 0.66)) }
}

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

/** Setara object-fit: cover untuk gambar 4:3 dengan titik fokus mendatar. */
export function coverBox(width: number, height: number, focus = 0.5): Box {
  const w = Math.max(width, (height * 4) / 3)
  const h = (w * 3) / 4
  return {
    width: w,
    height: h,
    left: Math.min(0, Math.max(width - w, width / 2 - focus * w)),
    top: (height - h) / 2,
  }
}

/** Sama dengan batas max-height pada guest.css, dikurangi pita simulasi. */
const SHORT = 686

/** Letak maket. Teks pembuka ada di kiri pada layar mendatar dan di atas pada layar tegak. */
export function modelBox(width: number, height: number, controls = false): Box {
  const frame = (w: number, left: number, top: number): Box => ({ width: w, height: (w * 3) / 4, left, top })
  if (width > height) {
    // Layar mendatar kecil, misalnya ponsel melintang atau perbesaran 200%.
    if (width < 880) {
      const w = Math.min(width * 0.58, height * 1.2)
      return frame(w, width - w - 4, height * 0.52 - (w * 3) / 8)
    }
    const short = height < SHORT
    const w = Math.min(width * 0.8, height * (short ? 1.3 : 1.46))
    return frame(w, width * 0.665 - w / 2, height * (short ? 0.55 : 0.5) - (w * 3) / 8)
  }
  // Di antara tombol pembuka dan ubin area, atau kontrol kamera yang sedikit lebih tinggi.
  const floor = height - (controls ? (height < SHORT ? 130 : 168) : 112)
  const top = height < SHORT ? 226 : controls ? 284 : Math.max(height * 0.42, 330)
  const w = Math.min(width * 1.2, height * 0.72, Math.max(180, ((floor - top) * 4) / 3))
  return frame(w, (width - w) / 2, floor - (w * 3) / 4)
}

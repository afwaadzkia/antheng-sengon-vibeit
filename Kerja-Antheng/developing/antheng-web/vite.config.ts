import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// Judul, deskripsi dan noscript mengikuti build. Teks demo tidak ikut ke guide.
const documents = {
  demo: {
    title: 'Simulasi · Warkop Antheng, Sengon, Jombang',
    description:
      'Prototipe privat dengan data fiktif. Pilih area duduk, ajukan tempat ke staf simulasi, lalu datang dalam 15 menit sejak disetujui.',
    noscript:
      '<p><strong>Simulasi · Tidak memesan tempat di warung</strong></p><h1>Warkop Antheng, Sengon, Jombang</h1><p>Prototipe ini membutuhkan JavaScript untuk memilih area dan mencoba pengajuan. Seluruh isinya data fiktif.</p>',
    head: '<link rel="preload" href="./katalog.json" as="fetch" crossorigin="anonymous" />',
  },
  guide: {
    title: 'Panduan kunjungan warung',
    description: 'Panduan area duduk, menu dan lokasi. Informasi tampil setelah disetujui pengelola.',
    noscript:
      '<h1>Panduan kunjungan warung</h1><p>Panduan ini membutuhkan JavaScript. Informasi area, menu dan lokasi baru ditampilkan setelah disetujui pengelola.</p>',
    head: '',
  },
}

function documentText(kind: keyof typeof documents): Plugin {
  const text = documents[kind]
  return {
    name: 'antheng-document-text',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replace('<!--app:title-->', text.title)
          .replace('<!--app:description-->', text.description)
          .replace('<!--app:head-->', text.head)
          .replace('<!--app:noscript-->', text.noscript),
    },
  }
}

export default defineConfig(({ mode }) => {
  // Hanya nilai persis "demo" yang membuka simulasi. Mode lain selalu menjadi guide.
  const demo = mode === 'demo'
  return {
    base: './',
    // Satu halaman tanpa router. Berkas yang hilang harus dijawab 404, bukan index.html.
    appType: 'mpa',
    publicDir: demo ? 'public-demo' : false,
    resolve: {
      alias: { '@app-entry': here(demo ? './src/app/DemoApp.tsx' : './src/app/GuideApp.tsx') },
    },
    plugins: [react(), documentText(demo ? 'demo' : 'guide')],
    build: {
      outDir: demo ? 'dist/demo' : 'dist/guide',
      emptyOutDir: true,
      chunkSizeWarningLimit: 800,
    },
    // Tanpa ini Vite dev memuat ulang halaman saat Three.js pertama kali diminta.
    ...(demo ? { optimizeDeps: { include: ['three', 'three/addons/controls/OrbitControls.js', 'three/addons/loaders/GLTFLoader.js'] } } : {}),
    server: { host: 'localhost', strictPort: true },
    preview: { host: 'localhost', strictPort: true },
  }
})

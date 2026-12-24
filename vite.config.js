import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import { staticPagesPlugin } from './scripts/static-pages.mjs'

// public/images/works/ 以下をスキャンして image-manifest.json を生成するプラグイン
// フォルダ名 = work id の規則で新規作品を追加すれば自動検出される
function imageManifestPlugin() {
  const generate = () => {
    const worksDir = path.resolve('./public/images/works')
    const manifest = {}
    if (fs.existsSync(worksDir)) {
      for (const entry of fs.readdirSync(worksDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        const files = fs.readdirSync(path.join(worksDir, entry.name))
          .filter(f => /\.(jpe?g|png|gif|webp|avif)$/i.test(f))
          .sort()
        manifest[entry.name] = files.map(f => `images/works/${entry.name}/${f}`)
      }
    }
    fs.writeFileSync(
      path.resolve('./public/data/image-manifest.json'),
      JSON.stringify(manifest, null, 2)
    )
  }

  return {
    name: 'image-manifest',
    buildStart() { generate() },
    configureServer(server) {
      generate()
      const update = f => {
        if (f.includes(`${path.sep}public${path.sep}images${path.sep}works${path.sep}`)) generate()
      }
      server.watcher.on('add', update)
      server.watcher.on('unlink', update)
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), imageManifestPlugin(), staticPagesPlugin()],
  build: {
    outDir: 'dist',
  },
  server: {
    host: '127.0.0.1',
    port: 3000,
    open: true
  }
})

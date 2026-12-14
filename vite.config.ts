import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

function pwaPrecachePlugin(): Plugin {
  return {
    name: 'quizpro-pwa-precache',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist')
      if (!fs.existsSync(distDir)) return

      const urls: string[] = ['/']
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name)
          if (entry.isDirectory()) {
            walk(full)
          } else if (entry.name !== 'sw.js') {
            const rel = '/' + path.relative(distDir, full).replace(/\\/g, '/')
            urls.push(rel)
          }
        }
      }
      walk(distDir)

      const swPath = path.join(distDir, 'sw.js')
      if (fs.existsSync(swPath)) {
        const swContent = fs.readFileSync(swPath, 'utf-8')
        const version = Date.now().toString(36)
        const updated = swContent
          .replace(
            "/*__PRECACHE_URLS__*/ ['/', '/index.html', '/manifest.webmanifest', '/icons/icon.svg']",
            JSON.stringify(urls)
          )
          .replace(
            "/*__CACHE_VERSION__*/ 'quizpro-dev-v1'",
            JSON.stringify(`quizpro-${version}`)
          )
        fs.writeFileSync(swPath, updated, 'utf-8')
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), pwaPrecachePlugin()],
})

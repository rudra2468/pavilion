import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Serves /api/ai during `npm run dev` so you don't need the Vercel CLI.
const devApi = () => ({
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use('/api/ai', async (req, res) => {
      let raw = ''
      for await (const chunk of req) raw += chunk
      const { default: handler } = await server.ssrLoadModule('/api/ai.js')
      req.body = raw
      res.status = (c) => ((res.statusCode = c), res)
      res.json = (d) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(d))
      }
      await handler(req, res)
    })
  },
})

// Fills the service worker with the list of built files so the app opens offline.
const offline = () => ({
  name: 'offline',
  apply: 'build',
  writeBundle(options, bundle) {
    const assets = ['/index.html', '/', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png', '/sounds/crowd.mp3',
      ...Object.keys(bundle).filter((f) => f !== 'index.html').map((f) => `/${f}`)]
    const file = join(options.dir, 'sw.js')
    const version = createHash('sha1').update(assets.join() + bundle['index.html'].source).digest('hex').slice(0, 8)
    writeFileSync(file, readFileSync(file, 'utf8').replace('const ASSETS = __ASSETS__', `const ASSETS = ${JSON.stringify(assets)}`).replace("'pavilion-__VERSION__'", `'pavilion-${version}'`))
  },
})

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), 'GEMINI_'))
  return { plugins: [react(), tailwindcss(), devApi(), offline()] }
})

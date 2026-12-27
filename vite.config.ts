import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Puts all files of the cocktails folder into one module, because hundreds of single requests would be slow. */
function cocktailFolder(): Plugin {
  const dir = resolve(import.meta.dirname, 'cocktails'), id = '\0virtual:cocktails'
  return {
    name: 'cocktail-folder',
    resolveId: (source) => (source === 'virtual:cocktails' ? id : undefined),
    load(module) {
      if (module !== id) return
      const list = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ id: f.slice(0, -5), ...JSON.parse(readFileSync(join(dir, f), 'utf8')) }))
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(list))})`
    },
    configureServer(server) {
      server.watcher.add(dir)
      let wait: ReturnType<typeof setTimeout> | undefined
      server.watcher.on('all', (_, file) => {
        if (!resolve(file).startsWith(dir) || !file.endsWith('.json')) return
        clearTimeout(wait)
        wait = setTimeout(() => {
          const module = server.moduleGraph.getModuleById(id)
          if (module) server.moduleGraph.invalidateModule(module)
          server.ws.send({ type: 'full-reload' })
        }, 200)
      })
    },
  }
}

export default defineConfig({
  // Relative paths, so the app works at https://<user>.github.io/<repo>/ under any repo name.
  base: './',
  plugins: [react(), cocktailFolder()],
  // All recipes are in one file, so it is bigger than Vite expects. Packed it is about 250 kB.
  build: { chunkSizeWarningLimit: 2500 },
  define: {
    // GitHub Actions sets GITHUB_REPOSITORY to "owner/name". Empty when built locally.
    __REPO__: JSON.stringify(process.env.GITHUB_REPOSITORY ?? ''),
  },
})

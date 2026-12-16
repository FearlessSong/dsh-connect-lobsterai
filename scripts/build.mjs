import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { build } from 'esbuild'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pluginId = 'dsh-connect-lobsterai'

await build({
  absWorkingDir: root,
  entryPoints: ['src/index.js'],
  outfile: 'lib/index.js',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  packages: 'external',
  legalComments: 'none',
  logLevel: 'info',
})

await build({
  absWorkingDir: root,
  entryPoints: ['src/client/index.jsx'],
  outfile: 'lib/client.js',
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'chrome120',
  jsx: 'automatic',
  external: ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'],
  legalComments: 'none',
  logLevel: 'info',
  banner: {
    js: `window.__ModuleLoader__.load({\n\tid: ${JSON.stringify(pluginId)},\n\tfactory: (require) => {\nvar module = { exports: {} };\nvar exports = module.exports;`,
  },
  footer: {
    js: 'return module.exports;\n\t}\n});',
  },
})

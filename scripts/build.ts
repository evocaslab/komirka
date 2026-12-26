/** Builds the static site into `dist/`: `node scripts/build.ts`, or `--serve` to build and serve it on port 5199. */
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import * as esbuild from 'esbuild'

const root = new URL('..', import.meta.url).pathname
const out = `${root}dist/`
rmSync(out, { recursive: true, force: true })
mkdirSync(out)
await esbuild.build({
  entryPoints: { app: `${root}src/ui/main.ts`, worker: `${root}src/ui/worker.ts`, style: `${root}src/ui/style.css` },
  outdir: out,
  bundle: true,
  minify: true,
  target: ['es2022', 'safari16'],
  legalComments: 'none',
})
cpSync(`${root}public`, out, { recursive: true })

// The offline copy is named by the content, so a new build replaces the old one and nothing is served stale.
const files = readdirSync(out).filter((name) => name !== 'sw.js')
const hash = createHash('sha256')
let weight = 0
for (const name of files) {
  const body = readFileSync(out + name)
  hash.update(name).update(body)
  weight += gzipSync(body).length
}
const worker = readFileSync(`${out}sw.js`, 'utf8')
  .replace('__VERSION__', hash.digest('hex').slice(0, 12))
  .replace('__FILES__', JSON.stringify(['./', ...files]))
writeFileSync(`${out}sw.js`, worker)
console.log(`${files.length} files, ${(weight / 1024).toFixed(1)} kB gzipped`)

if (process.argv.includes('--serve')) {
  const context = await esbuild.context({})
  const { port } = await context.serve({ servedir: out, port: 5199, host: '127.0.0.1' })
  console.log(`http://127.0.0.1:${port}/`)
}

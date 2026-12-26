// Depois do `vite build`: grava em dist/ uma página HTML pronta por endereço,
// mais sitemap.xml, robots.txt e 404.html (ver docs/adr/0003).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createServer } from 'vite'

const DIST = 'dist'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
try {
  const { renderSite } = await vite.ssrLoadModule('/src/site/site.jsx')
  const files = renderSite(readFileSync(join(DIST, 'index.html'), 'utf8'))
  for (const [name, content] of files) {
    const target = join(DIST, name)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, content)
  }
  console.log(`${files.size} arquivos prontos em ${DIST}/`)
} finally {
  await vite.close()
}

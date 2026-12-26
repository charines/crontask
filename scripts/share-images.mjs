// Gera public/compartilhar/*.png (imagem do link) e o ícone da Tela de Início.
// Rodar à mão quando um desenho ou texto mudar: node scripts/share-images.mjs
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const vite = await createServer({ server: { port: 5199, strictPort: true }, logLevel: 'error' })
await vite.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const { PAGES } = await vite.ssrLoadModule('/src/site/pages.js')
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  mkdirSync('public/compartilhar', { recursive: true })

  // O desenho sai da própria página, com as cores do app.
  const drawingAt = async (path) => {
    await page.goto(`http://localhost:5199${path}`)
    return page.locator('svg[role="img"]').first().evaluate((svg) => svg.outerHTML.replace(/class="w-20"/, 'width="560"'))
  }
  const shoot = async ({ title, detail, drawing, image }) => {
    await page.evaluate(
      ([heading, line, svg]) => {
        document.body.innerHTML = `
          <div style="position:fixed;inset:0;display:flex;align-items:center;gap:24px;padding:0 40px 0 72px;background:#102219;font-family:Inter,sans-serif;color:#fff">
            <div style="flex:1">
              <div style="font-size:40px;font-weight:900;letter-spacing:-.03em">Cron<span style="color:#11d473">Task</span></div>
              <div style="margin-top:36px;font-size:62px;line-height:1.08;font-weight:800;letter-spacing:-.03em;text-wrap:balance">${heading}</div>
              <div style="margin-top:28px;font-size:30px;line-height:1.35;color:#cbd5e1">${line}</div>
            </div>
            <div style="flex:none">${svg}</div>
          </div>`
      },
      [title, detail, drawing],
    )
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `public${image}` })
  }

  for (const { path, image, suggestion } of PAGES.filter(({ view }) => view === 'suggestion')) {
    const count = suggestion.numbers.length
    const drawing = await drawingAt(path)
    await shoot({
      title: suggestion.headline,
      detail: count === 1 ? 'Desenho, tempo e timer' : `${count} posições, com desenhos e timer`,
      drawing,
      image,
    })
  }
  const drawing = await drawingAt('/alongamento/flexor-do-quadril')
  await shoot({
    title: 'Timer de alongamento e treino',
    detail: 'Com desenhos e avisos sonoros.<br>Grátis e sem cadastro',
    drawing,
    image: PAGES[0].image,
  })

  await page.setViewportSize({ width: 180, height: 180 })
  // O iPhone arredonda os cantos sozinho.
  await page.setContent(`<style>body{margin:0}svg{display:block;width:180px}</style>${readFileSync('public/favicon.svg', 'utf8').replace('rx="7"', '')}`)
  await page.screenshot({ path: 'public/apple-touch-icon.png' })
} finally {
  await browser.close()
  await vite.close()
}

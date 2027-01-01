// Gera o material da indicação em public/compartilhar/: qr.svg (início do app),
// convite.png (imagem em pé para Stories) e cartaz.pdf (A4).
// Rodar à mão se o endereço, um desenho ou um texto mudar: node scripts/share-invite.mjs
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import qrcode from 'qrcode-generator'
import { createServer } from 'vite'

const OUTPUT = 'public/compartilhar'
const DRAWING_PAGE = '/alongamento/flexor-do-quadril'

const vite = await createServer({ server: { port: 5199, strictPort: true }, logLevel: 'error' })
await vite.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const { inviteTo } = await vite.ssrLoadModule('/src/site/share.js')
  const { url } = inviteTo()
  const address = new URL(url).host

  const qr = qrcode(0, 'M')
  qr.addData(url)
  qr.make()
  // Em volta, 4 quadrinhos brancos: sem eles, a câmera pode não ler.
  const qrSvg = qr.createSvgTag({ cellSize: 8, margin: 32, scalable: true })
  writeFileSync(`${OUTPUT}/qr.svg`, qrSvg)

  // O desenho sai da própria página, com as cores do app.
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } })
  const openWith = async (layout) => {
    await page.goto(`http://localhost:5199${DRAWING_PAGE}`)
    const drawing = await page.locator('svg[role="img"]').first().evaluate((svg) => svg.outerHTML.replace(/class="w-20"/, 'width="100%"'))
    await page.evaluate((html) => { document.body.innerHTML = html }, layout(drawing))
    await page.evaluate(() => document.fonts.ready)
  }
  const logo = 'Cron<span style="color:#11d473">Task</span>'

  await openWith((drawing) => `
    <div style="position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 90px;background:#102219;color:#fff;text-align:center;font-family:Inter,sans-serif">
      <div style="font-size:76px;font-weight:900;letter-spacing:-.03em">${logo}</div>
      <div style="margin-top:36px;font-size:84px;line-height:1.08;font-weight:800;letter-spacing:-.03em">Alongue com<br>timer e desenhos</div>
      <div style="width:720px;margin-top:40px">${drawing}</div>
      <div style="width:380px;height:380px;margin-top:30px;border-radius:32px;overflow:hidden">${qrSvg}</div>
      <div style="margin-top:40px;font-size:44px;font-weight:700">${address}</div>
      <div style="margin-top:14px;font-size:36px;color:#cbd5e1">Grátis e sem cadastro</div>
    </div>`)
  await page.screenshot({ path: `${OUTPUT}/convite.png` })

  // Fundo branco, para gastar pouca tinta.
  await openWith((drawing) => `
    <div style="box-sizing:border-box;width:210mm;height:296mm;display:flex;flex-direction:column;align-items:center;padding:16mm;background:#fff;color:#102219;text-align:center;font-family:Inter,sans-serif">
      <div style="box-sizing:border-box;width:100%;padding:9mm 30mm 6mm;border-radius:8mm;background:#102219;color:#fff">
        <div style="font-size:15mm;line-height:1;font-weight:900;letter-spacing:-.03em">${logo}</div>
        <div style="width:96mm;margin:4mm auto 0">${drawing}</div>
      </div>
      <div style="margin-top:9mm;font-size:11mm;line-height:1.1;font-weight:800;letter-spacing:-.03em">Alongue com timer e desenhos</div>
      <div style="margin-top:3mm;font-size:5.5mm">Aponte a câmera do celular. É grátis e sem cadastro.</div>
      <div style="width:88mm;height:88mm;margin-top:3mm">${qrSvg}</div>
      <div style="font-size:7mm;font-weight:700">${address}</div>
    </div>`)
  // Sem isto, o fundo escuro do app vaza no pé da folha, e o PDF leva o título da página do desenho.
  await page.evaluate(() => {
    document.documentElement.style.background = '#fff'
    document.body.style.background = '#fff'
    document.title = 'Cartaz do CronTask'
  })
  await page.pdf({ path: `${OUTPUT}/cartaz.pdf`, format: 'A4', printBackground: true, pageRanges: '1' })
} finally {
  await browser.close()
  await vite.close()
}

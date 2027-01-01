// Gera o material da indicação: public/compartilhar/qr.svg, o QR code do início do app.
// Rodar à mão se o endereço do site mudar: node scripts/share-invite.mjs
import { writeFileSync } from 'node:fs'
import qrcode from 'qrcode-generator'
import { createServer } from 'vite'

const vite = await createServer({ server: { port: 5199, strictPort: true }, logLevel: 'error' })
await vite.listen()
try {
  const { inviteTo } = await vite.ssrLoadModule('/src/site/share.js')
  const qr = qrcode(0, 'M')
  qr.addData(inviteTo().url)
  qr.make()
  // Em volta, 4 quadrinhos brancos: sem eles, a câmera pode não ler.
  const qrSvg = qr.createSvgTag({ cellSize: 8, margin: 32, scalable: true })
  writeFileSync('public/compartilhar/qr.svg', qrSvg)
} finally {
  await vite.close()
}

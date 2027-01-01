import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import App from './App'

const press = async (name) => userEvent.click(await screen.findByRole('button', { name }))
const panel = () => screen.findByRole('region', { name: 'Mais formas de compartilhar' })
const messageOf = (link) => new URL(link.href).searchParams.get('text')
const HOME = 'https://crontask.6essh.com.br/'

function openAt(path, library = []) {
  localStorage.setItem('crontask_sequences', JSON.stringify(library))
  window.history.replaceState(null, '', path)
  return render(<App />)
}

async function finish(steps) {
  await press('Iniciar Sequência')
  // A preparação e cada etapa.
  for (let skipped = 0; skipped <= steps; skipped += 1) await press('Pular etapa')
  await screen.findByRole('heading', { name: 'Sequência concluída!' })
}

function stubNavigator(properties) {
  for (const [name, value] of Object.entries(properties)) Object.defineProperty(navigator, name, { value, configurable: true })
}

afterEach(() => {
  for (const name of ['clipboard', 'share', 'canShare']) delete navigator[name]
  vi.unstubAllGlobals()
})

describe('compartilhar', () => {
  test.each(['/', '/sobre'])('em %s, o botão mostra o QR code e o endereço do app, e fecha', async (path) => {
    openAt(path)
    await press('Mais formas de compartilhar')

    const sharing = await panel()
    expect(within(sharing).getByRole('img', { name: 'QR code que abre o CronTask' })).toBeInTheDocument()
    expect(within(sharing).getByText(HOME)).toBeInTheDocument()

    await press('Mais formas de compartilhar')
    expect(screen.queryByRole('region', { name: 'Mais formas de compartilhar' })).not.toBeInTheDocument()
  })

  test('quem concluiu uma sugestão indica a página dela', async () => {
    openAt('/alongamento/pescoco')
    await press('Usar esta sugestão')
    await finish(3)

    const message = messageOf(screen.getByRole('link', { name: 'Compartilhar no WhatsApp' }))
    expect(message).toContain('Alongamento de pescoço')
    expect(message).toContain(`${HOME}alongamento/pescoco`)
    await press('Mais formas de compartilhar')
    expect(within(await panel()).getByText(`${HOME}alongamento/pescoco`)).toBeInTheDocument()
  })

  test('quem concluiu a própria sequência indica o app, sem contar o que ela tem', async () => {
    openAt('/', [{ id: 'a', name: 'Meu segredo', steps: [{ name: 'Prancha', durationSeconds: 40 }] }])
    await press('Editar Meu segredo')
    await finish(1)

    const message = messageOf(screen.getByRole('link', { name: 'Compartilhar no WhatsApp' }))
    expect(message).toMatch(/https:\/\/crontask\.6essh\.com\.br\/$/)
    expect(message).not.toMatch(/segredo|Prancha/)
  })

  test('copiar o link avisa que copiou', async () => {
    const writeText = vi.fn().mockResolvedValue()
    stubNavigator({ clipboard: { writeText } })
    openAt('/')
    await press('Mais formas de compartilhar')
    await press('Copiar link')

    expect(writeText).toHaveBeenCalledWith(HOME)
    expect(await screen.findByText('Link copiado.')).toBeInTheDocument()
  })

  test('sem permissão para copiar, diz o que fazer', async () => {
    stubNavigator({ clipboard: { writeText: vi.fn().mockRejectedValue(new Error('negado')) } })
    openAt('/')
    await press('Mais formas de compartilhar')
    await press('Copiar link')

    expect(await screen.findByText('Não deu para copiar. Selecione o endereço acima.')).toBeInTheDocument()
  })

  describe('imagem para outros apps', () => {
    const image = new Blob(['png'], { type: 'image/png' })
    const stubImage = () => vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, blob: async () => image }))

    test('no celular, abre o menu do aparelho com a imagem', async () => {
      stubImage()
      const share = vi.fn().mockResolvedValue()
      stubNavigator({ share, canShare: ({ files }) => files.length === 1 })
      openAt('/')
      await press('Mais formas de compartilhar')
      await press('Instagram e outros apps')

      const [{ files }] = share.mock.calls[0]
      expect(files[0]).toMatchObject({ name: 'crontask.png', type: 'image/png' })
    })

    test('desistir no menu do aparelho não mostra erro', async () => {
      stubImage()
      stubNavigator({ share: vi.fn().mockRejectedValue(new DOMException('', 'AbortError')), canShare: () => true })
      openAt('/')
      await press('Mais formas de compartilhar')
      await press('Instagram e outros apps')

      expect(screen.getByRole('status')).toBeEmptyDOMElement()
    })

    test('se o aparelho recusar, sugere baixar a imagem', async () => {
      stubImage()
      stubNavigator({ share: vi.fn().mockRejectedValue(new DOMException('', 'NotAllowedError')), canShare: () => true })
      openAt('/')
      await press('Mais formas de compartilhar')
      await press('Instagram e outros apps')

      expect(await screen.findByText('Não deu para abrir os outros apps. Baixe a imagem.')).toBeInTheDocument()
    })

    test('sem o menu do aparelho, resta baixar a imagem', async () => {
      stubImage()
      openAt('/')
      await press('Mais formas de compartilhar')

      const download = within(await panel()).getByRole('link', { name: 'Baixar imagem' })
      expect(download).toHaveAttribute('href', '/compartilhar/convite.png')
      expect(download).toHaveAttribute('download', 'crontask.png')
      expect(screen.queryByRole('button', { name: 'Instagram e outros apps' })).not.toBeInTheDocument()
    })
  })

  test('a página Sobre oferece o cartaz para imprimir', async () => {
    openAt('/sobre')
    const poster = await screen.findByRole('link', { name: 'Baixar o cartaz (PDF)' })
    expect(poster).toHaveAttribute('href', '/compartilhar/cartaz.pdf')
  })
})

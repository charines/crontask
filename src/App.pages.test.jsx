import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from './App'

const follow = async (name) => userEvent.click(await screen.findByRole('link', { name }))
const press = async (name) => userEvent.click(await screen.findByRole('button', { name }))
const HOME = 'CronTask timer de alongamento e treino'
const title = (name) => screen.findByRole('heading', { name, level: 1 })

function openAt(path) {
  window.history.replaceState(null, '', path)
  return render(<App />)
}

describe('páginas pelo endereço', () => {
  test('a sugestão abre direto, com o nome, como fazer e o aviso', async () => {
    openAt('/alongamento/corrida')

    expect(await title('Alongamento para corrida')).toBeInTheDocument()
    expect(screen.getByText(/^Apoie as mãos na parede e estique uma perna atrás/)).toBeInTheDocument()
    expect(screen.getByText(/não substituem a orientação de um profissional/)).toBeInTheDocument()
    expect(document.title).toBe('Alongamento depois da corrida: 5 posições com timer')
  })

  test('navegar muda o endereço, e o voltar do celular funciona', async () => {
    openAt('/')
    await follow('Sugestões')
    await title('Alongamentos prontos')
    expect(window.location.pathname).toBe('/alongamento')
    await follow(/^Tronco/)
    await title('Alongamento de tronco')
    expect(window.location.pathname).toBe('/alongamento/tronco')

    act(() => window.history.back())
    await title('Alongamentos prontos')
    act(() => window.history.back())
    await title(HOME)
    expect(window.location.pathname).toBe('/')
  })

  test('o botão de voltar da tela sobe um nível, mesmo vindo de um link', async () => {
    openAt('/alongamento/tronco')
    await follow('Voltar para as sugestões')
    await title('Alongamentos prontos')
    expect(window.location.pathname).toBe('/alongamento')
    await follow('Voltar para a lista')
    await title(HOME)
    expect(window.location.pathname).toBe('/')
  })

  test('uma sugestão relacionada abre no topo, e o voltar da tela vai para a lista', async () => {
    openAt('/alongamento/pescoco')
    const list = (await title('Alongamento de pescoço')).parentElement
    await follow('Jiu-jitsu')
    const opened = await title('Alongamento para jiu-jitsu')
    expect(window.location.pathname).toBe('/alongamento/jiu-jitsu')
    // Tela nova, e não a mesma já rolada até o fim.
    expect(opened.parentElement).not.toBe(list)
    await follow('Voltar para as sugestões')
    await title('Alongamentos prontos')
  })

  test('quem já tem sequências vê a lista, sem a apresentação', async () => {
    localStorage.setItem('crontask_sequences', JSON.stringify([{ id: 's', name: 'Treino A', steps: [{ name: 'Prancha', durationSeconds: 30 }] }]))
    openAt('/')
    await title('CronTask')
    expect(screen.queryByRole('link', { name: 'Corrida' })).not.toBeInTheDocument()
  })

  test.each([
    ['sem sequências', '[]'],
    ['com sequências', JSON.stringify([{ id: 's', name: 'Treino A', steps: [{ name: 'Prancha', durationSeconds: 30 }] }])],
  ])('a tela principal convida pelo WhatsApp, %s', (_, saved) => {
    localStorage.setItem('crontask_sequences', saved)
    openAt('/')

    const link = screen.getByRole('link', { name: 'Compartilhar no WhatsApp' })
    const url = new URL(link.href)
    expect(url.origin + url.pathname).toBe('https://wa.me/')
    expect(url.searchParams.get('text')).toBe(
      'Estou usando o CronTask para alongar: ele marca o tempo de cada posição, com desenhos. É grátis e não precisa de cadastro. https://crontask.6essh.com.br/'
    )
    // Em outra aba, para o app continuar aberto.
    expect(link).toHaveAttribute('target', '_blank')
  })

  test('endereço desconhecido leva ao início', async () => {
    openAt('/alongamento/xadrez')
    await title('Página não encontrada')
    await follow('Ir para o início')
    await title(HOME)
    expect(window.location.pathname).toBe('/')
  })

  test('usar pelo link e iniciar mantém a sessão, e a cópia fica na lista', async () => {
    const app = openAt('/alongamento/tronco')
    await press('Usar esta sugestão')
    expect(await screen.findByLabelText('Nome da sequência')).toHaveValue('Tronco')
    await press('Iniciar Sequência')
    expect(await screen.findByText('Sessão Iniciando')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
    app.unmount()

    // Recarregar a página volta à lista, com a cópia salva.
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Tronco', level: 3 })).toBeInTheDocument()
  })

  test('a página Sobre explica o app e sai da tela inicial', async () => {
    openAt('/')
    await follow('Sobre o CronTask')

    await title('Sobre o CronTask')
    expect(window.location.pathname).toBe('/sobre')
    expect(document.title).toBe('Sobre o CronTask: como funciona')
    expect(screen.getByText(/grátis e não pede cadastro/)).toBeInTheDocument()
    expect(screen.getByText(/ficam só no seu aparelho/)).toBeInTheDocument()
    expect(screen.getByText(/não substituem a orientação de um profissional/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '6ESSH' })).toHaveAttribute('href', 'https://6essh.com.br')

    await follow('Voltar para o início')
    await title(HOME)
  })

  test('a página Sobre diz o que é registrado de quem visita e com quem falar', async () => {
    openAt('/sobre')
    expect(await screen.findByRole('heading', { name: 'Privacidade' })).toBeInTheDocument()
    expect(screen.getByText(/não tem cadastro, anúncios nem rastreadores/)).toBeInTheDocument()
    expect(screen.getByText(/endereço IP/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'site da 6ESSH' })).toHaveAttribute('href', 'https://6essh.com.br')
  })
})

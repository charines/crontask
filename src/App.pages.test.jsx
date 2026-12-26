import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from './App'

const follow = async (name) => userEvent.click(await screen.findByRole('link', { name }))
const press = async (name) => userEvent.click(await screen.findByRole('button', { name }))
const title = (name) => screen.findByRole('heading', { name, level: 1 })

function openAt(path) {
  window.history.replaceState(null, '', path)
  return render(<App />)
}

describe('páginas pelo endereço', () => {
  test('a sugestão abre direto, com o nome, como fazer e o aviso', async () => {
    openAt('/alongamento/corrida')

    expect(await title('Corrida')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Alongamento para corrida' })).toBeInTheDocument()
    expect(screen.getByText(/^Apoie as mãos na parede e estique uma perna atrás/)).toBeInTheDocument()
    expect(screen.getByText(/não substituem a orientação de um profissional/)).toBeInTheDocument()
    expect(document.title).toBe('Alongamento para corrida: 5 posições com timer')
  })

  test('navegar muda o endereço, e o voltar do celular funciona', async () => {
    openAt('/')
    await follow('Sugestões')
    await title('Sugestões')
    expect(window.location.pathname).toBe('/alongamento')
    await follow(/^Tronco/)
    await title('Tronco')
    expect(window.location.pathname).toBe('/alongamento/tronco')

    act(() => window.history.back())
    await title('Sugestões')
    act(() => window.history.back())
    await title('CronTask')
    expect(window.location.pathname).toBe('/')
  })

  test('o botão de voltar da tela sobe um nível, mesmo vindo de um link', async () => {
    openAt('/alongamento/tronco')
    await press('Voltar para as sugestões')
    await title('Sugestões')
    expect(window.location.pathname).toBe('/alongamento')
    await press('Voltar para a lista')
    await title('CronTask')
    expect(window.location.pathname).toBe('/')
  })

  test('endereço desconhecido leva ao início', async () => {
    openAt('/alongamento/xadrez')
    await title('Página não encontrada')
    await follow('Ir para o início')
    await title('CronTask')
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

    await press('Voltar para o início')
    await title('CronTask')
  })
})

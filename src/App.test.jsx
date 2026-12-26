import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'
import App from './App'

const SEQUENCE = [
  { id: 'a', name: 'Prancha', durationSeconds: 30 },
  { id: 'b', name: 'Agachamento', durationSeconds: 20 },
]

const passSeconds = (seconds) => act(() => vi.advanceTimersByTimeAsync(seconds * 1000))
const currentStep = () => screen.getByRole('heading', { level: 2 }).textContent
const timeLeft = () => screen.getAllByRole('heading', { level: 1 })[0].textContent

async function press(name) {
  fireEvent.click(screen.getByRole('button', { name }))
  await passSeconds(0.05)
}

async function startSession() {
  localStorage.setItem('crontask_activities', JSON.stringify(SEQUENCE))
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Continuar Sequência' }))
  // A troca de tela é animada; a preparação de 5 s já está correndo.
  await passSeconds(2)
}

describe('sessão na tela', () => {
  // Um relógio só para o arquivo: recriá-lo a cada teste trava as animações.
  beforeAll(() => {
    vi.useFakeTimers()
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  test('ao voltar da tela bloqueada, mostra a etapa em que a sessão está', async () => {
    await startSession()

    // Bloqueada, a hora passa mas nenhum temporizador do navegador roda.
    vi.setSystemTime(Date.now() + 40_000)
    fireEvent(document, new Event('visibilitychange'))
    await passSeconds(0)

    // 42 s de sessão: 5 de preparação + 30 da prancha, 7 s dentro do agachamento.
    expect(currentStep()).toBe('2 de 2')
    expect(timeLeft()).toBe('13')
  })

  test('pausar congela o tempo na tela, e retomar continua de onde parou', async () => {
    await startSession()
    await press('Pular etapa')
    await passSeconds(10)
    await press('Pausar')
    expect(timeLeft()).toBe('20')

    await passSeconds(60)
    expect(timeLeft()).toBe('20')

    await press('Retomar')
    await passSeconds(5)
    expect(timeLeft()).toBe('15')
  })

  test('o botão de voltar leva à etapa anterior', async () => {
    await startSession()
    await press('Pular etapa')
    await press('Pular etapa')
    expect(currentStep()).toBe('2 de 2')

    await press('Voltar etapa')

    expect(currentStep()).toBe('1 de 2')
    expect(timeLeft()).toBe('30')
  })

  test('tocar num botão do timer enquanto a tela sai não quebra o app', async () => {
    await startSession()
    const skipButton = screen.getByRole('button', { name: 'Pular etapa' })

    fireEvent.click(screen.getByRole('button', { name: 'Sair da sessão' }))
    fireEvent.click(skipButton)
    await passSeconds(1)

    expect(screen.getByRole('heading', { name: 'Configurar Sequência' })).toBeInTheDocument()
  })

  test('ao concluir, mostra a tela de conclusão, e "Repetir" começa pela preparação', async () => {
    await startSession()
    await press('Pular etapa')
    await press('Pular etapa')
    await press('Pular etapa')
    await passSeconds(1)
    expect(screen.getByRole('heading', { name: 'Sequência concluída!' })).toBeInTheDocument()

    await press('Repetir')
    await passSeconds(1)

    expect(currentStep()).toBe('Sessão Iniciando')
    expect(timeLeft()).toBe('4')
  })

  test('"Voltar", na conclusão, leva à configuração', async () => {
    await startSession()
    await passSeconds(60)
    await passSeconds(1) // animação da troca de tela
    expect(screen.getByRole('heading', { name: 'Sequência concluída!' })).toBeInTheDocument()

    await press('Voltar')
    await passSeconds(1)

    expect(screen.getByRole('heading', { name: 'Configurar Sequência' })).toBeInTheDocument()
  })
})

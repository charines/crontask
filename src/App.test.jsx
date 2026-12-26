import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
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
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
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
})

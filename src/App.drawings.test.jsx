import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'
import App from './App'

const TRICEPS = [
  { id: 'a', name: 'Tríceps (Direito)', durationSeconds: 20, stretch: 25 },
  { id: 'b', name: 'Trocar de lado', durationSeconds: 5, isBreak: true },
  { id: 'c', name: 'Tríceps (Esquerdo)', durationSeconds: 20, stretch: 25 },
  { id: 'd', name: 'Descanso', durationSeconds: 10, isBreak: true },
  { id: 'e', name: 'Prancha', durationSeconds: 30 },
]

const passSeconds = (seconds) => act(() => vi.advanceTimersByTimeAsync(seconds * 1000))
const drawing = () => screen.queryByRole('img')?.getAttribute('aria-label') ?? null
const title = () => screen.getByRole('heading', { level: 1 }).textContent
const timeLeft = () => screen.getByRole('timer').textContent

async function skip(times = 1) {
  for (let i = 0; i < times; i++) {
    fireEvent.click(screen.getByRole('button', { name: 'Pular etapa' }))
    await passSeconds(0.05)
  }
}

async function startSession() {
  localStorage.setItem('crontask_sequences', JSON.stringify([{ id: 's', name: 'Braços', steps: TRICEPS }]))
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar Braços' }))
  // A troca de tela é animada; a preparação de 5 s já está correndo.
  await passSeconds(2)
}

describe('desenhos na sessão', () => {
  // Um relógio só para o arquivo: recriá-lo a cada teste trava as animações.
  beforeAll(() => {
    vi.useFakeTimers()
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  test('durante o alongamento, mostra o desenho, o lado e o tempo', async () => {
    await startSession()
    await skip()
    await passSeconds(3)

    expect(drawing()).toBe('Desenho: Tríceps, lado direito')
    expect(title()).toBe('Tríceps')
    expect(screen.getByText('Lado direito')).toBeInTheDocument()
    expect(timeLeft()).toBe('17')

    await skip(2)
    expect(drawing()).toBe('Desenho: Tríceps, lado esquerdo')
    expect(screen.getByText('Lado esquerdo')).toBeInTheDocument()
  })

  test('etapa sem desenho mantém a tela com o círculo', async () => {
    await startSession()
    await skip(5)

    expect(drawing()).toBeNull()
    expect(screen.getByRole('heading', { name: 'Prancha', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Tempo Restante')).toBeInTheDocument()
  })

  test('na preparação, na troca de lado e no descanso, mostra o que vem a seguir', async () => {
    await startSession()
    expect(drawing()).toBe('Desenho: Tríceps, lado direito')
    expect(screen.getByText('A seguir')).toBeInTheDocument()
    expect(timeLeft()).toBe('3')

    await skip(2)
    expect(drawing()).toBe('Desenho: Tríceps, lado esquerdo')
    expect(title()).toBe('Tríceps')
    expect(screen.getByText('A seguir')).toBeInTheDocument()
    expect(timeLeft()).toBe('5')

    // Depois do descanso vem a Prancha, que não tem desenho.
    await skip(2)
    expect(drawing()).toBeNull()
    expect(screen.getByRole('heading', { name: 'Descanso', level: 1 })).toBeInTheDocument()
  })
})

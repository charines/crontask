import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import App from './App'

const SEQUENCE = [
  { name: 'Prancha', durationSeconds: 30 },
  { name: 'Descanso', durationSeconds: 10, isBreak: true },
]

const passSeconds = (seconds) => act(() => vi.advanceTimersByTimeAsync(seconds * 1000))

async function press(name) {
  fireEvent.click(screen.getByRole('button', { name }))
  await passSeconds(1)
}

async function startSession() {
  localStorage.setItem('crontask_activities', JSON.stringify(SEQUENCE))
  render(<App />)
  await press('Continuar Sequência')
}

// Faz o papel do aparelho: `held` são os bloqueios que mantêm a tela acesa agora.
function fakeDevice(request = async () => {}) {
  const held = new Set()
  const wakeLock = {
    request: vi.fn(async () => {
      await request()
      const lock = { release: async () => held.delete(lock) }
      held.add(lock)
      return lock
    }),
  }
  Object.defineProperty(navigator, 'wakeLock', { value: wakeLock, configurable: true })
  return { isScreenKeptOn: () => held.size > 0, turnScreenOff: () => held.clear() }
}

describe('tela acesa', () => {
  // Um relógio só para o arquivo: recriá-lo a cada teste trava as animações.
  beforeAll(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    delete navigator.wakeLock
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  test('fica acesa da preparação ao descanso, e só durante a sessão', async () => {
    const device = fakeDevice()
    render(<App />).unmount()
    expect(device.isScreenKeptOn()).toBe(false)

    await startSession()
    expect(device.isScreenKeptOn()).toBe(true)

    await passSeconds(38)
    expect(screen.getByRole('heading', { name: 'Descanso', level: 1 })).toBeInTheDocument()
    expect(device.isScreenKeptOn()).toBe(true)
  })
})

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
  await press('Iniciar Minha sequência')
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
    localStorage.clear()
    expect(device.isScreenKeptOn()).toBe(false)

    await startSession()
    expect(device.isScreenKeptOn()).toBe(true)

    await passSeconds(38)
    expect(screen.getByRole('heading', { name: 'Descanso', level: 1 })).toBeInTheDocument()
    expect(device.isScreenKeptOn()).toBe(true)
  })

  test('pode apagar ao pausar, e volta a ficar acesa ao retomar', async () => {
    const device = fakeDevice()
    await startSession()

    await press('Pausar')
    expect(device.isScreenKeptOn()).toBe(false)

    await press('Retomar')
    expect(device.isScreenKeptOn()).toBe(true)
  })

  test('pode apagar ao sair da sessão', async () => {
    const device = fakeDevice()
    await startSession()

    await press('Sair da sessão')

    expect(device.isScreenKeptOn()).toBe(false)
  })

  test('pode apagar na conclusão', async () => {
    const device = fakeDevice()
    await startSession()

    await passSeconds(60)
    await passSeconds(1)

    expect(screen.getByRole('heading', { name: 'Sequência concluída!' })).toBeInTheDocument()
    expect(device.isScreenKeptOn()).toBe(false)
  })

  test('volta a ficar acesa depois de bloquear e desbloquear', async () => {
    const device = fakeDevice()
    await startSession()

    device.turnScreenOff()
    fireEvent(document, new Event('visibilitychange'))
    await passSeconds(0)

    expect(device.isScreenKeptOn()).toBe(true)
  })

  test('se o aparelho só atende depois da pausa, a tela pode apagar', async () => {
    let answer
    const device = fakeDevice(() => new Promise((resolve) => { answer = resolve }))
    await startSession()
    await press('Pausar')

    answer()
    await passSeconds(0)

    expect(device.isScreenKeptOn()).toBe(false)
  })

  test('se o aparelho recusa, a sessão segue no tempo escolhido', async () => {
    const device = fakeDevice(async () => { throw new DOMException('bateria fraca', 'NotAllowedError') })
    await startSession()

    await passSeconds(36)

    expect(device.isScreenKeptOn()).toBe(false)
    expect(screen.getByRole('heading', { name: 'Descanso', level: 1 })).toBeInTheDocument()
    // 37 s de sessão: 5 de preparação + 30 da prancha, 2 dentro dos 10 de descanso.
    expect(screen.getByRole('heading', { name: '8', level: 1 })).toBeInTheDocument()
  })
})

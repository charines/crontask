import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import App from './App'

const SEQUENCE = [
  { name: 'Prancha', durationSeconds: 6 },
  { name: 'Descanso', durationSeconds: 4, isBreak: true },
]

const passSeconds = (seconds) => act(() => vi.advanceTimersByTimeAsync(seconds * 1000))

async function press(name) {
  fireEvent.click(screen.getByRole('button', { name }))
  await passSeconds(0)
}

async function startSession() {
  localStorage.setItem('crontask_activities', JSON.stringify(SEQUENCE))
  render(<App />)
  await press('Iniciar Minha sequência')
}

// Faz o papel do alto-falante: anota a frequência de cada bipe e em que segundo saiu.
function fakeSpeaker() {
  const startedAt = Date.now()
  const beeps = []
  const contexts = []
  class FakeAudioContext {
    state = 'running'
    currentTime = 0
    destination = {}
    constructor() {
      contexts.push(this)
    }
    async resume() {
      this.state = 'running'
    }
    async close() {
      this.state = 'closed'
    }
    createGain() {
      return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect: (next) => next }
    }
    createOscillator() {
      return {
        frequency: { value: 0 },
        connect: (next) => next,
        stop() {},
        start: function () {
          if (contexts.at(-1).state === 'running') beeps.push([Math.round((Date.now() - startedAt) / 1000), this.frequency.value])
        },
      }
    }
  }
  vi.stubGlobal('AudioContext', FakeAudioContext)
  return { beeps, silence: () => { contexts.at(-1).state = 'interrupted' } }
}

const [TICK, STEP, END] = [880, 1320, 1760]

describe('avisos na tela', () => {
  // Um relógio só para o arquivo: recriá-lo a cada teste trava as animações.
  beforeAll(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  test('os bipes saem no tempo escolhido para cada etapa, inclusive o descanso', async () => {
    const speaker = fakeSpeaker()
    await startSession()

    for (let second = 0; second < 20; second++) await passSeconds(1)

    expect(speaker.beeps).toEqual([
      [2, TICK], [3, TICK], [4, TICK], [5, STEP], // 5 s de preparação
      [8, TICK], [9, TICK], [10, TICK], [11, STEP], // 6 s de prancha
      [12, TICK], [13, TICK], [14, TICK], [15, STEP], [15, END], // 4 s de descanso e a conclusão
    ])
  })

  test('depois de bloquear e desbloquear, os próximos bipes voltam a tocar', async () => {
    const speaker = fakeSpeaker()
    await startSession()
    await passSeconds(1)

    speaker.silence()
    fireEvent(document, new Event('visibilitychange'))
    for (let second = 0; second < 4; second++) await passSeconds(1)

    expect(speaker.beeps.map(([, frequency]) => frequency)).toEqual([TICK, TICK, TICK, STEP])
  })

  test('se o aparelho recusa o som, a sessão segue', async () => {
    vi.stubGlobal('AudioContext', class { constructor() { throw new DOMException('sem áudio', 'NotSupportedError') } })
    await startSession()
    for (let second = 0; second < 7; second++) await passSeconds(1)

    expect(screen.getByRole('heading', { name: 'Prancha', level: 1 })).toBeInTheDocument()
  })

  test('o botão desliga o som, e a escolha vale para a próxima abertura', async () => {
    const speaker = fakeSpeaker()
    await startSession()
    await passSeconds(1)
    await press('Desligar som')
    for (let second = 0; second < 10; second++) await passSeconds(1)
    expect(speaker.beeps).toEqual([])

    cleanup()
    await startSession()
    await passSeconds(1)
    await press('Ligar som')
    for (let second = 0; second < 2; second++) await passSeconds(1)
    expect(speaker.beeps.map(([, frequency]) => frequency)).toEqual([TICK, TICK])
  })

  test('com a preferência de som ilegível, começa ligado', async () => {
    fakeSpeaker()
    localStorage.setItem('crontask_sound', '{x')
    await startSession()
    await passSeconds(1)

    expect(screen.getByRole('button', { name: 'Desligar som' })).toBeInTheDocument()
  })

  test('vibra na troca e na conclusão, mesmo com o som desligado', async () => {
    localStorage.setItem('crontask_sound', 'false')
    const vibrate = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true })
    await startSession()

    for (let second = 0; second < 6; second++) await passSeconds(1)
    expect(vibrate).toHaveBeenCalledTimes(1)

    for (let second = 0; second < 14; second++) await passSeconds(1)
    expect(vibrate).toHaveBeenCalledTimes(3)
    delete navigator.vibrate
  })

  test('se o som não voltar sozinho, um toque na tela o traz de volta', async () => {
    const speaker = fakeSpeaker()
    await startSession()
    await passSeconds(1)

    speaker.silence()
    fireEvent.click(document.body)
    for (let second = 0; second < 2; second++) await passSeconds(1)

    expect(speaker.beeps.map(([, frequency]) => frequency)).toEqual([TICK, TICK])
  })
})

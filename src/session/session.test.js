import { describe, expect, test } from 'vitest'
import { read, start } from './session'

const T0 = 1_000_000
const at = (seconds) => T0 + seconds * 1000

const SEQUENCE = [
  { id: 'a', name: 'Prancha', durationSeconds: 30 },
  { id: 'b', name: 'Descanso', durationSeconds: 10, isBreak: true },
  { id: 'c', name: 'Agachamento', durationSeconds: 20 },
]

describe('sessão', () => {
  test('começa na preparação, com 5 segundos', () => {
    const session = start(SEQUENCE, T0)

    expect(read(session, T0)).toMatchObject({ phase: 'preparation', secondsLeft: 5, isPaused: false })
    expect(read(session, at(2))).toMatchObject({ phase: 'preparation', secondsLeft: 3 })
  })
})

import { describe, expect, test } from 'vitest'
import { cueBetween } from './cues'
import { back, pause, resume, skip, start } from './session'

const T0 = 1_000_000
const at = (seconds) => T0 + seconds * 1000

const SEQUENCE = [
  { name: 'Prancha', durationSeconds: 30 },
  { name: 'Descanso', durationSeconds: 10, isBreak: true },
]
// Preparação até 5 s, prancha até 35 s, descanso até 45 s.
const SESSION = start(SEQUENCE, T0)

const cueAt = (seconds, session = SESSION) =>
  cueBetween({ session, now: at(seconds - 0.1) }, { session, now: at(seconds) })

describe('avisos da sessão', () => {
  test('bipe curto quando a contagem mostra 3, 2 e 1', () => {
    expect([32, 33, 34].map((seconds) => cueAt(seconds))).toEqual(['tick', 'tick', 'tick'])
    expect(cueAt(31)).toBe(null)
    expect(cueAt(33.5)).toBe(null)
  })

  test('troca e conclusão têm avisos próprios', () => {
    expect([5, 35, 45].map((seconds) => cueAt(seconds))).toEqual(['step', 'step', 'completed'])
  })
})

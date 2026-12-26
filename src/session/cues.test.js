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

  test('mudar de etapa na mão não avisa, mas pular a última conclui com aviso', () => {
    const change = (action, seconds, session = SESSION) =>
      cueBetween({ session, now: at(seconds - 0.1) }, { session: action(session, at(seconds)), now: at(seconds) })

    expect(change(skip, 20)).toBe(null)
    expect(change(back, 36)).toBe(null)
    expect(change(skip, 40)).toBe('completed')
    expect(change(skip, 90, pause(SESSION, at(40)))).toBe('completed')
  })

  test('pausar e retomar nos segundos finais não repete o bipe', () => {
    const paused = pause(SESSION, at(32.5))
    const resumed = resume(paused, at(60))

    expect(cueBetween({ session: SESSION, now: at(32.4) }, { session: paused, now: at(32.5) })).toBe(null)
    expect(cueBetween({ session: paused, now: at(32.5) }, { session: resumed, now: at(60) })).toBe(null)
  })

  test('na volta de uma ausência, os avisos perdidos não tocam', () => {
    const returning = (from, to) => cueBetween({ session: SESSION, now: at(from) }, { session: SESSION, now: at(to) })

    expect(returning(10, 37)).toBe(null)
    expect(returning(10, 33)).toBe(null)
    expect(returning(10, 300)).toBe(null)
    // Em segundo plano o navegador atrasa o tique para cerca de 1 s; isso não é ausência.
    expect(returning(34.1, 35.2)).toBe('step')
  })

  test('sem sessão antes ou depois, não avisa', () => {
    expect(cueBetween({ session: null, now: T0 }, { session: SESSION, now: T0 })).toBe(null)
    expect(cueBetween({ session: SESSION, now: at(10) }, { session: null, now: at(10) })).toBe(null)
  })
})

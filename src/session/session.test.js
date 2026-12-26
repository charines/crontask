import { describe, expect, test } from 'vitest'
import { back, pause, read, resume, skip, start } from './session'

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

  test('entra na primeira etapa quando a preparação acaba', () => {
    const session = start(SEQUENCE, T0)

    expect(read(session, at(5))).toMatchObject({ phase: 'step', stepIndex: 0, secondsLeft: 30 })
    expect(read(session, at(15))).toMatchObject({ phase: 'step', stepIndex: 0, secondsLeft: 20 })
  })

  test('depois de uma ausência longa, mostra a etapa em que está de verdade', () => {
    const session = start(SEQUENCE, T0)

    // 5 de preparação + 30 + 10 = 45; aos 52 s faltam 13 dos 20 da terceira.
    expect(read(session, at(52))).toMatchObject({ phase: 'step', stepIndex: 2, secondsLeft: 13 })
  })

  test('conclui quando a última etapa termina, mesmo muito tempo depois', () => {
    const session = start(SEQUENCE, T0)

    expect(read(session, at(64))).toMatchObject({ phase: 'step', stepIndex: 2, secondsLeft: 1 })
    expect(read(session, at(65))).toMatchObject({ phase: 'completed', secondsLeft: 0 })
    expect(read(session, at(9000))).toMatchObject({ phase: 'completed', secondsLeft: 0 })
  })

  test('uma etapa de 1,5 s dura 1,5 s e mostra segundos inteiros', () => {
    const session = start([{ id: 'x', name: 'Salto', durationSeconds: 1.5 }, SEQUENCE[0]], T0)

    expect(read(session, at(5))).toMatchObject({ stepIndex: 0, secondsLeft: 2 })
    expect(read(session, at(6.4))).toMatchObject({ stepIndex: 0, secondsLeft: 1 })
    expect(read(session, at(6.5))).toMatchObject({ stepIndex: 1, secondsLeft: 30 })
  })

  test('pausada, congela o tempo mesmo depois de uma ausência longa', () => {
    const session = pause(start(SEQUENCE, T0), at(15))

    expect(read(session, at(15))).toMatchObject({ phase: 'step', stepIndex: 0, secondsLeft: 20, isPaused: true })
    expect(read(session, at(9000))).toMatchObject({ phase: 'step', stepIndex: 0, secondsLeft: 20, isPaused: true })
  })

  test('retomada, continua do ponto exato em que parou', () => {
    const paused = pause(start(SEQUENCE, T0), at(15.4))
    const session = resume(paused, at(100))

    expect(read(session, at(100))).toMatchObject({ stepIndex: 0, secondsLeft: 20, isPaused: false })
    expect(read(session, at(119.5))).toMatchObject({ stepIndex: 0, secondsLeft: 1 })
    expect(read(session, at(119.6))).toMatchObject({ stepIndex: 1, secondsLeft: 10 })
  })

  test('pular inicia a próxima etapa por inteiro', () => {
    const inPreparation = skip(start(SEQUENCE, T0), at(2))
    expect(read(inPreparation, at(2))).toMatchObject({ phase: 'step', stepIndex: 0, secondsLeft: 30 })

    const inBreak = skip(inPreparation, at(10))
    expect(read(inBreak, at(10))).toMatchObject({ phase: 'step', stepIndex: 1, secondsLeft: 10 })
  })

  test('pular depois de uma ausência parte da etapa em que a sessão está de verdade', () => {
    // Aos 40 s a sessão está no descanso; pular leva ao agachamento.
    const session = skip(start(SEQUENCE, T0), at(40))

    expect(read(session, at(40))).toMatchObject({ phase: 'step', stepIndex: 2, secondsLeft: 20 })
  })

  test('pular na última etapa conclui, e pular de novo não muda nada', () => {
    const completed = skip(start(SEQUENCE, T0), at(50))
    expect(read(completed, at(50))).toMatchObject({ phase: 'completed', secondsLeft: 0 })

    expect(read(skip(completed, at(51)), at(51))).toMatchObject({ phase: 'completed', secondsLeft: 0 })
  })

  test('pular com a sessão pausada continua pausado, com a etapa nova inteira', () => {
    const session = skip(pause(start(SEQUENCE, T0), at(15)), at(60))
    expect(read(session, at(80))).toMatchObject({ stepIndex: 1, secondsLeft: 10, isPaused: true })

    const resumed = resume(session, at(90))
    expect(read(resumed, at(94))).toMatchObject({ stepIndex: 1, secondsLeft: 6, isPaused: false })
  })

  test('guarda a sequência do momento do início', () => {
    const steps = [...SEQUENCE]
    const session = start(steps, T0)
    steps.length = 0

    expect(read(session, at(5))).toMatchObject({ phase: 'step', stepIndex: 0, secondsLeft: 30 })
  })

  test('voltar com mais de 3 s de etapa reinicia a etapa atual', () => {
    // O agachamento começa aos 45 s.
    const session = back(start(SEQUENCE, T0), at(48.1))

    expect(read(session, at(48.1))).toMatchObject({ phase: 'step', stepIndex: 2, secondsLeft: 20 })
  })

  test('voltar com até 3 s de etapa vai para a anterior, mesmo que seja descanso', () => {
    const inBreak = back(start(SEQUENCE, T0), at(48))
    expect(read(inBreak, at(48))).toMatchObject({ phase: 'step', stepIndex: 1, secondsLeft: 10 })

    const inFirst = back(inBreak, at(49))
    expect(read(inFirst, at(49))).toMatchObject({ phase: 'step', stepIndex: 0, secondsLeft: 30 })
  })

  test('voltar na primeira etapa ou na preparação sempre recomeça', () => {
    const inFirst = back(start(SEQUENCE, T0), at(6))
    expect(read(inFirst, at(6))).toMatchObject({ phase: 'step', stepIndex: 0, secondsLeft: 30 })

    const inPreparation = back(start(SEQUENCE, T0), at(2))
    expect(read(inPreparation, at(2))).toMatchObject({ phase: 'preparation', secondsLeft: 5 })
  })

  test('voltar com a sessão pausada usa o tempo em que ela parou e continua pausado', () => {
    // Parou com 2 s de agachamento; o tempo pausado não conta para os 3 s.
    const session = back(pause(start(SEQUENCE, T0), at(47)), at(500))

    expect(read(session, at(600))).toMatchObject({ stepIndex: 1, secondsLeft: 10, isPaused: true })
  })
})

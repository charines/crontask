import { describe, expect, test } from 'vitest'
import { totalSeconds } from '../format'
import { readSavedSteps } from '../sequence/sequence'
import { joinedName, joinSuggestions, stepsOf, SUGGESTIONS } from './suggestions'

const suggestion = (name) => SUGGESTIONS.find((item) => item.name === name)

describe('sugestões', () => {
  test('monta os lados, a troca e o descanso, sem descanso no fim', () => {
    const steps = stepsOf(suggestion('Tronco'), 10)

    expect(steps.map(({ name, durationSeconds, isBreak }) => [name, durationSeconds, isBreak === true])).toEqual([
      ['Inclinação lateral (Direito)', 20, false],
      ['Trocar de lado', 5, true],
      ['Inclinação lateral (Esquerdo)', 20, false],
      ['Descanso', 10, true],
      ['Cobra', 20, false],
    ])
  })

  // Totais da spec #25, com 10 s de descanso.
  test.each([
    ['Corrida', 345],
    ['Musculação', 310],
    ['Natação', 285],
    ['Jiu-jitsu', 330],
    ['Pescoço', 35],
    ['Ombros, costas e braços', 275],
    ['Peitoral e frente do ombro', 75],
    ['Tronco', 75],
    ['Posterior de coxa', 295],
    ['Quadríceps', 120],
    ['Flexor do quadril', 65],
    ['Adutores', 185],
    ['Glúteo e lombar', 330],
    ['Panturrilha', 65],
  ])('%s dura %i s', (name, seconds) => {
    expect(totalSeconds(stepsOf(suggestion(name), 10))).toBe(seconds)
  })

  test('sem descanso, os alongamentos emendam, e a troca de lado continua', () => {
    expect(stepsOf(suggestion('Tronco'), 0).map((step) => step.name)).toEqual([
      'Inclinação lateral (Direito)',
      'Trocar de lado',
      'Inclinação lateral (Esquerdo)',
      'Cobra',
    ])
  })

  test('cada atividade guarda o número do alongamento, para receber o desenho depois', () => {
    const steps = stepsOf(suggestion('Tronco'), 10)

    expect(steps.map((step) => step.stretch)).toEqual([5, undefined, 5, undefined, 29])
    expect(readSavedSteps(JSON.stringify(steps)).steps.map((step) => step.stretch)).toEqual([5, undefined, 5, undefined, 29])
    expect(readSavedSteps('[{"name":"A","durationSeconds":5,"stretch":"x"}]').steps[0]).not.toHaveProperty('stretch')
  })
})

describe('juntar sugestões', () => {
  const pick = (...names) => names.map(suggestion)
  const stretches = (steps) => [...new Set(steps.map((step) => step.stretch).filter(Boolean))]

  test('entram na ordem escolhida, com descanso entre uma sugestão e outra e nenhum no fim', () => {
    const { steps, added, repeated } = joinSuggestions(pick('Pescoço', 'Tronco'), 15)

    expect(steps.map(({ name, durationSeconds }) => [name, durationSeconds])).toEqual([
      ['Pescoço (em movimento) (Direito)', 15],
      ['Trocar de lado', 5],
      ['Pescoço (em movimento) (Esquerdo)', 15],
      ['Descanso', 15],
      ['Inclinação lateral (Direito)', 20],
      ['Trocar de lado', 5],
      ['Inclinação lateral (Esquerdo)', 20],
      ['Descanso', 15],
      ['Cobra', 20],
    ])
    expect({ added, repeated }).toEqual({ added: 3, repeated: 0 })
    expect(stretches(joinSuggestions(pick('Tronco', 'Pescoço'), 15).steps)).toEqual([5, 29, 1])
  })

  // Exemplos da spec #44, com 10 s de descanso.
  test('alongamento repetido entra uma vez, na primeira posição', () => {
    const { steps, added, repeated } = joinSuggestions(pick('Corrida', 'Musculação'), 10)

    expect(stretches(steps)).toEqual([23, 10, 13, 11, 16, 4, 7, 5, 20])
    expect({ added, repeated, seconds: totalSeconds(steps) }).toEqual({ added: 9, repeated: 2, seconds: 535 })
    expect(totalSeconds(joinSuggestions(pick('Corrida', 'Pescoço'), 10).steps)).toBe(390)
  })

  test('sem descanso, as sugestões emendam', () => {
    const { steps } = joinSuggestions(pick('Pescoço', 'Tronco'), 0)
    expect(steps.map((step) => step.name)).not.toContain('Descanso')
  })

  const summary = (steps) => steps.map(({ name, durationSeconds }) => `${name} ${durationSeconds}`)
  const PRANCHA = { id: 'p', name: 'Prancha', durationSeconds: 40 }
  const PAUSA = { id: 'd', name: 'Descanso', durationSeconds: 7, isBreak: true }

  test('ao continuar uma sequência, começa por um descanso, a menos que ela já termine em um', () => {
    const next = (current, rest) => summary(joinSuggestions(pick('Peitoral e frente do ombro'), rest, current).steps).slice(0, 2)

    expect(next([PRANCHA], 15)).toEqual(['Descanso 15', 'Braços para trás 20'])
    expect(next([PRANCHA, PAUSA], 15)).toEqual(['Braços para trás 20', 'Descanso 15'])
    expect(next([PRANCHA], 0)).toEqual(['Braços para trás 20', 'Peitoral com rotação (Direito) 20'])
  })

  test('o que a sequência já tem não entra de novo', () => {
    const current = stepsOf(suggestion('Corrida'), 10)

    const { steps, added, repeated } = joinSuggestions(pick('Musculação'), 10, current)
    expect(stretches(steps)).toEqual([4, 7, 5, 20])
    expect({ added, repeated }).toEqual({ added: 4, repeated: 2 })

    expect(joinSuggestions(pick('Panturrilha', 'Flexor do quadril'), 10, current)).toEqual({ steps: [], added: 0, repeated: 2 })
  })

  test('o nome diz o que foi juntado', () => {
    expect(joinedName(pick('Corrida'))).toBe('Corrida')
    expect(joinedName(pick('Corrida', 'Pescoço'))).toBe('Corrida + Pescoço')
    expect(joinedName(pick('Corrida', 'Pescoço', 'Tronco'))).toBe('Corrida + 2')
  })
})

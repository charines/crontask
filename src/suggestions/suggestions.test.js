import { describe, expect, test } from 'vitest'
import { totalSeconds } from '../format'
import { readSavedSteps } from '../sequence/sequence'
import { stepsOf, SUGGESTIONS } from './suggestions'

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

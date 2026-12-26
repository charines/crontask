import { describe, expect, test } from 'vitest'
import { stretchesOf, SUGGESTIONS } from '../suggestions/suggestions'
import { drawingOf } from './drawings'
import { POSES } from './poses'

describe('desenhos dos alongamentos', () => {
  test('todo alongamento das sugestões tem um desenho só dele', () => {
    const numbers = [...new Set(SUGGESTIONS.flatMap(stretchesOf).map(({ number }) => number))].sort((a, b) => a - b)

    expect(numbers).toHaveLength(30)
    expect([...POSES.keys()]).toEqual(numbers)
    expect(new Set([...POSES.values()].map((pose) => JSON.stringify(pose))).size).toBe(30)
  })
})

describe('desenho de uma etapa', () => {
  const step = { id: 'a', name: 'Cobra', durationSeconds: 20, stretch: 29 }

  test('separa o lado do nome e espelha o esquerdo', () => {
    expect(drawingOf(step)).toEqual({ stretch: 29, name: 'Cobra', side: null, isMirrored: false })
    expect(drawingOf({ ...step, name: 'Tríceps (Direito)', stretch: 25 })).toEqual({
      stretch: 25, name: 'Tríceps', side: 'Lado direito', isMirrored: false,
    })
    expect(drawingOf({ ...step, name: 'Tríceps (Esquerdo)', stretch: 25 })).toEqual({
      stretch: 25, name: 'Tríceps', side: 'Lado esquerdo', isMirrored: true,
    })
  })

  test.each([
    ['etapa da pessoa', { name: 'Prancha', durationSeconds: 30 }],
    ['número fora do catálogo', { ...step, stretch: 31 }],
    ['descanso', { ...step, isBreak: true }],
    ['nenhuma etapa', null],
  ])('%s não tem desenho', (_, given) => {
    expect(drawingOf(given)).toBeNull()
  })
})

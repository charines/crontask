import { describe, expect, test } from 'vitest'
import { stretchesOf, SUGGESTIONS } from '../suggestions/suggestions'
import { POSES } from './poses'

describe('desenhos dos alongamentos', () => {
  test('todo alongamento das sugestões tem um desenho só dele', () => {
    const numbers = [...new Set(SUGGESTIONS.flatMap(stretchesOf).map(({ number }) => number))].sort((a, b) => a - b)

    expect(numbers).toHaveLength(30)
    expect([...POSES.keys()]).toEqual(numbers)
    expect(new Set([...POSES.values()].map((pose) => JSON.stringify(pose))).size).toBe(30)
  })
})

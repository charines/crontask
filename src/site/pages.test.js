import { describe, expect, test } from 'vitest'
import { stretchesOf, SUGGESTIONS } from '../suggestions/suggestions'
import { PAGES, pageAt } from './pages'

describe('páginas do site', () => {
  test('cada sugestão tem um endereço próprio e estável', () => {
    expect(PAGES.map(({ path }) => path)).toEqual([
      '/',
      '/alongamento',
      '/alongamento/corrida',
      '/alongamento/musculacao',
      '/alongamento/natacao',
      '/alongamento/jiu-jitsu',
      '/alongamento/pescoco',
      '/alongamento/ombros-costas-e-bracos',
      '/alongamento/peitoral-e-frente-do-ombro',
      '/alongamento/tronco',
      '/alongamento/posterior-de-coxa',
      '/alongamento/quadriceps',
      '/alongamento/flexor-do-quadril',
      '/alongamento/adutores',
      '/alongamento/gluteo-e-lombar',
      '/alongamento/panturrilha',
      '/sobre',
    ])
  })

  test('encontra a página pelo endereço, com ou sem barra no fim', () => {
    expect(pageAt('/').view).toBe('landing')
    expect(pageAt('/alongamento').view).toBe('suggestions')
    expect(pageAt('/alongamento/corrida').suggestion.name).toBe('Corrida')
    expect(pageAt('/alongamento/corrida/').suggestion.name).toBe('Corrida')
    expect(pageAt('/alongamento/xadrez').view).toBe('notFound')
  })

  test('cada página tem título e descrição só dela', () => {
    for (const field of ['title', 'description']) {
      const texts = PAGES.map((page) => page[field])
      expect(texts.every((text) => text?.length > 20)).toBe(true)
      expect(new Set(texts).size).toBe(PAGES.length)
    }
    expect(pageAt('/alongamento/corrida').title).toBe('Alongamento depois da corrida: 5 posições com timer')
    expect(pageAt('/alongamento/posterior-de-coxa').title).toBe('Alongamento de posterior de coxa com timer')
  })

  test('todo alongamento diz como fazer', () => {
    const texts = SUGGESTIONS.flatMap(stretchesOf).map(({ howTo }) => howTo)
    expect(texts.every((text) => text?.endsWith('.'))).toBe(true)
    expect(new Set(texts).size).toBe(30)
  })
})

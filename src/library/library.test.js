import { describe, expect, test } from 'vitest'
import { addSequence, markUsed, removeSequence, renameSequence, updateSteps } from './library'

const PRANCHA = { id: 'p', name: 'Prancha', durationSeconds: 30 }
const SALTO = { id: 's', name: 'Salto', durationSeconds: 10 }

const names = (library) => library.map((sequence) => sequence.name)

describe('minhas sequências', () => {
  test('a sequência nova entra no topo, e nome repetido ganha número', () => {
    let library = addSequence([], { name: 'Corrida', steps: [PRANCHA] })
    library = addSequence(library, { name: 'Natação', steps: [SALTO] })
    library = addSequence(library, { name: 'Corrida', steps: [] })
    library = addSequence(library, { name: 'Corrida', steps: [] })

    expect(names(library)).toEqual(['Corrida 3', 'Corrida 2', 'Natação', 'Corrida'])
    expect(library[3].steps).toEqual([PRANCHA])
    expect(new Set(library.map((sequence) => sequence.id)).size).toBe(4)
  })

  const LIBRARY = [
    { id: '1', name: 'Corrida', steps: [PRANCHA] },
    { id: '2', name: 'Natação', steps: [SALTO] },
    { id: '3', name: 'Pescoço', steps: [] },
  ]

  test('a sequência usada vai para o topo', () => {
    expect(names(markUsed(LIBRARY, '2'))).toEqual(['Natação', 'Corrida', 'Pescoço'])
  })

  test('renomear tira espaços das pontas e ignora nome vazio', () => {
    expect(names(renameSequence(LIBRARY, '2', ' Piscina '))).toEqual(['Corrida', 'Piscina', 'Pescoço'])
    expect(names(renameSequence(LIBRARY, '2', '   '))).toEqual(['Corrida', 'Natação', 'Pescoço'])
  })

  test('apagar e mudar etapas só mexem na sequência escolhida', () => {
    expect(names(removeSequence(LIBRARY, '1'))).toEqual(['Natação', 'Pescoço'])

    const changed = updateSteps(LIBRARY, '2', (steps) => [...steps, PRANCHA])
    expect(changed[1].steps).toEqual([SALTO, PRANCHA])
    expect(changed[0].steps).toEqual([PRANCHA])
    expect(LIBRARY[1].steps).toEqual([SALTO])
  })
})

import { describe, expect, test } from 'vitest'
import { addSequence } from './library'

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
})

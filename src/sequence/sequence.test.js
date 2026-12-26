import { describe, expect, test } from 'vitest'
import { importSteps } from './sequence'

const importing = (items) => importSteps(JSON.stringify(items))

describe('importar uma sequência', () => {
  test('aceita um arquivo exportado pelo app', () => {
    const { steps, errors } = importing([
      { id: '1', name: 'Prancha', durationSeconds: 30 },
      { id: '2', name: 'Descanso', durationSeconds: 5, isBreak: true },
    ])

    expect(errors).toEqual([])
    expect(steps).toMatchObject([
      { name: 'Prancha', durationSeconds: 30 },
      { name: 'Descanso', durationSeconds: 5, isBreak: true },
    ])
  })

  test('diz qual etapa está errada e por quê', () => {
    const { errors } = importing([
      { name: 'Prancha', durationSeconds: 30 },
      { name: '   ', durationSeconds: 10 },
      { name: 'Salto' },
    ])

    expect(errors).toEqual(['Etapa 2: falta o nome', 'Etapa 3: falta a duração'])
  })
})

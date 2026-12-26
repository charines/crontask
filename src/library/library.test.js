import { describe, expect, test } from 'vitest'
import { addSequence, exportLibrary, importSequences, markUsed, readLibrary, removeSequence, renameSequence, updateSteps } from './library'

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

describe('ler o que está salvo', () => {
  test('a sequência do formato antigo vira "Minha sequência"', () => {
    const { library, errors } = readLibrary(null, '[{"id":"1","name":"Prancha","durationSeconds":30}]')

    expect(library).toMatchObject([{ name: 'Minha sequência', steps: [{ name: 'Prancha', durationSeconds: 30 }] }])
    expect(errors).toEqual([])
  })

  test.each([[null], ['[]']])('formato antigo com %j não cria sequência', (legacy) => {
    expect(readLibrary(null, legacy)).toEqual({ library: [], errors: [] })
  })

  test('a lista nova vale mais que o formato antigo', () => {
    const saved = JSON.stringify([{ id: 'x', name: 'Corrida', steps: [SALTO] }])

    const { library } = readLibrary(saved, '[{"name":"Prancha","durationSeconds":30}]')

    expect(library).toMatchObject([{ id: 'x', name: 'Corrida', steps: [{ name: 'Salto', durationSeconds: 10 }] }])
  })

  test('com partes estragadas, ficam as etapas boas e os erros dizem onde', () => {
    const { library, errors } = readLibrary(
      JSON.stringify([
        { id: '1', name: 'Corrida', steps: [PRANCHA, { name: 'Salto' }] },
        { id: '1', name: '', steps: [SALTO] },
        { id: '3', name: 'Natação', steps: 'x' },
        null,
        { id: '5', name: 'Vazia', steps: [] },
      ]),
      null,
    )

    expect(names(library)).toEqual(['Corrida', 'Minha sequência'])
    expect(library[0].steps).toMatchObject([{ name: 'Prancha' }])
    expect(library[0].id).not.toBe(library[1].id)
    expect(errors).toEqual([
      'Corrida, etapa 2: falta a duração',
      'Natação: a lista de etapas estava ilegível',
      'Minha sequência: a lista de etapas estava ilegível',
    ])
  })

  test.each(['{x', '{"a":1}', 'null'])('com a lista salva como %s, começa vazia e avisa', (saved) => {
    expect(readLibrary(saved, null)).toEqual({ library: [], errors: ['As sequências salvas estavam ilegíveis'] })
  })
})

describe('arquivo com todas as sequências', () => {
  const LIBRARY = [
    { id: '1', name: 'Corrida', steps: [PRANCHA] },
    { id: '2', name: 'Natação', steps: [SALTO, { id: 'd', name: 'Descanso', durationSeconds: 5, isBreak: true }] },
  ]

  test('importar de volta recria todas, na mesma ordem', () => {
    const { sequences, errors } = importSequences(exportLibrary(LIBRARY), 'x.json')

    expect(errors).toEqual([])
    expect(sequences).toMatchObject([
      { name: 'Corrida', steps: [{ name: 'Prancha', durationSeconds: 30 }] },
      { name: 'Natação', steps: [{ name: 'Salto' }, { name: 'Descanso', isBreak: true }] },
    ])
  })

  test('uma lista de etapas vira uma sequência com o nome do arquivo', () => {
    expect(importSequences('[{"name":"A","durationSeconds":5}]', 'minha_manha.json')).toMatchObject({
      sequences: [{ name: 'Minha manha', steps: [{ name: 'A' }] }],
      errors: [],
    })
  })

  test('qualquer erro recusa o arquivo inteiro e diz onde está', () => {
    const text = JSON.stringify([
      { name: 'Corrida', steps: [PRANCHA] },
      { name: 'Natação', steps: [SALTO, { name: 'Costas' }] },
      { steps: [] },
      { name: 'Pescoço' },
    ])

    expect(importSequences(text, 'x.json')).toEqual({
      sequences: [],
      errors: [
        'Natação, etapa 2: falta a duração',
        'Sequência 3: falta o nome',
        'Pescoço: não tem nenhuma etapa',
      ],
    })
  })

  test('arquivo ilegível é recusado', () => {
    expect(importSequences('{x', 'x.json')).toEqual({ sequences: [], errors: ['O arquivo não é um JSON válido'] })
  })
})

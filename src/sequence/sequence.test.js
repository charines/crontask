import { describe, expect, test } from 'vitest'
import { changeStep, createSteps, importSteps, readSavedSteps } from './sequence'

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

  test.each([
    [{ durationSeconds: 5 }, 'falta o nome'],
    [null, 'falta o nome e falta a duração'],
    [{ name: 42, durationSeconds: 5 }, 'falta o nome'],
    [{ name: 'A', durationSeconds: null }, 'falta a duração'],
    [{ name: 'A', durationSeconds: '' }, 'falta a duração'],
    [{ name: 'A', durationSeconds: 0 }, 'a duração precisa ser um número maior que zero'],
    [{ name: 'A', durationSeconds: -3 }, 'a duração precisa ser um número maior que zero'],
    [{ name: 'A', durationSeconds: '30s' }, 'a duração precisa ser um número maior que zero'],
    [{ name: 'A', durationSeconds: [30] }, 'a duração precisa ser um número maior que zero'],
    [{ name: 'a'.repeat(181), durationSeconds: 5 }, 'o nome passa de 180 caracteres'],
  ])('recusa a etapa %j', (item, problem) => {
    expect(importing([item]).errors).toEqual([`Etapa 1: ${problem}`])
  })

  test('normaliza a etapa: espaços, duração em texto e campos desconhecidos', () => {
    const { steps, errors } = importing([
      { name: ' Salto ', durationSeconds: '1.5', isBreak: 'não', cor: 'azul' },
    ])

    expect(errors).toEqual([])
    expect(steps).toEqual([{ id: expect.any(String), name: 'Salto', durationSeconds: 1.5 }])
  })

  test('dá a cada etapa um identificador só dela', () => {
    const { steps } = importing([
      { id: '1', name: 'A', durationSeconds: 5 },
      { id: '1', name: 'B', durationSeconds: 5 },
    ])

    expect(steps[0].id).not.toBe(steps[1].id)
  })

  test.each([
    ['{x', 'O arquivo não é um JSON válido'],
    ['{"a":1}', 'O arquivo não tem uma lista de etapas'],
    ['null', 'O arquivo não tem uma lista de etapas'],
    ['[]', 'O arquivo não tem nenhuma etapa'],
  ])('recusa o arquivo %s', (text, error) => {
    expect(importSteps(text)).toEqual({ steps: [], errors: [error] })
  })

  test('mostra os 3 primeiros erros e quantos faltam', () => {
    const bad = { name: 'A' }

    expect(importing([bad, bad, bad]).errors).toHaveLength(3)
    expect(importing([bad, bad, bad, bad]).errors).toEqual([
      'Etapa 1: falta a duração',
      'Etapa 2: falta a duração',
      'Etapa 3: falta a duração',
      'E mais 1 etapa com erro',
    ])
    expect(importing([bad, bad, bad, bad, bad]).errors.at(-1)).toBe('E mais 2 etapas com erro')
  })

  test('o lado acrescentado pelo app não conta no limite do nome', () => {
    const name = `${'a'.repeat(180)} (Esquerdo)`

    expect(importing([{ name, durationSeconds: 5 }])).toMatchObject({ errors: [], steps: [{ name }] })
  })
})

describe('ler a sequência salva', () => {
  test('mantém as etapas boas e diz quais saíram', () => {
    const { steps, errors } = readSavedSteps(
      '[{"id":"1","name":"A","durationSeconds":5},{"id":"2","name":"Descanso","durationSeconds":null,"isBreak":true}]',
    )

    expect(steps).toMatchObject([{ name: 'A', durationSeconds: 5 }])
    expect(errors).toEqual(['Etapa 2: falta a duração'])
  })

  test.each([
    ['{x', ['A sequência salva estava ilegível']],
    ['{"a":1}', ['A sequência salva estava ilegível']],
    ['[]', []],
    [null, []],
  ])('com %j salvo, começa vazia', (text, errors) => {
    expect(readSavedSteps(text)).toEqual({ steps: [], errors })
  })
})

describe('montar etapas pelo formulário', () => {
  const FORM = { name: 'Prancha', duration: '30', bothSides: false, addRest: false, restDuration: '5' }
  const summary = ({ steps }) => steps.map(({ name, durationSeconds }) => [name, durationSeconds])

  test('cria a atividade, com os dois lados e os descansos', () => {
    expect(summary(createSteps(FORM))).toEqual([['Prancha', 30]])
    expect(summary(createSteps({ ...FORM, bothSides: true, addRest: true }))).toEqual([
      ['Prancha (Direito)', 30],
      ['Descanso', 5],
      ['Prancha (Esquerdo)', 30],
      ['Descanso', 5],
    ])
    expect(createSteps({ ...FORM, addRest: true }).steps[1].isBreak).toBe(true)
  })

  test.each([
    [{ name: '  ' }, ['Atividade: falta o nome']],
    [{ name: '', duration: '' }, ['Atividade: falta o nome e falta a duração']],
    [{ duration: '0' }, ['Atividade: a duração precisa ser um número maior que zero']],
    [{ addRest: true, restDuration: '' }, ['Descanso: falta a duração']],
    [{ duration: '', addRest: true, restDuration: '-1' }, [
      'Atividade: falta a duração',
      'Descanso: a duração precisa ser um número maior que zero',
    ]],
  ])('com %j, não cria nada e diz o que falta', (changes, errors) => {
    expect(createSteps({ ...FORM, ...changes })).toEqual({ steps: [], errors })
  })

  test('sem descanso, ignora os segundos de descanso', () => {
    expect(createSteps({ ...FORM, addRest: false, restDuration: '' }).errors).toEqual([])
  })
})

describe('ajustar uma etapa', () => {
  const REST = { id: '7', name: 'Descanso', durationSeconds: 10, isBreak: true }

  test('muda nome e duração e mantém o resto', () => {
    expect(changeStep(REST, { name: ' Respirar ', duration: '7.5' })).toEqual({
      step: { id: '7', name: 'Respirar', durationSeconds: 7.5, isBreak: true },
      errors: [],
    })
  })

  test('recusa nome ou duração inválidos', () => {
    expect(changeStep(REST, { name: '', duration: '0' })).toEqual({
      step: REST,
      errors: ['Etapa: falta o nome e a duração precisa ser um número maior que zero'],
    })
  })
})

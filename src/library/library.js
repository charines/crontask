import { checkSteps, createId, importSteps, parse, readSavedSteps, summarize } from '../sequence/sequence'

export const DEFAULT_NAME = 'Minha sequência'

// A lista fica na ordem de uso: a primeira é a usada por último.

export function addSequence(library, { name, steps }) {
  return [{ id: createId(), name: uniqueName(library, name), steps }, ...library]
}

function uniqueName(library, name) {
  const taken = new Set(library.map((sequence) => sequence.name))
  if (!taken.has(name)) return name
  let number = 2
  while (taken.has(`${name} ${number}`)) number += 1
  return `${name} ${number}`
}

// "alongamento_da_manha.json" vira "Alongamento da manha".
export function nameFromFile(fileName) {
  const words = fileName.replace(/\.json$/i, '').replaceAll('_', ' ').trim()
  return words ? words[0].toUpperCase() + words.slice(1) : DEFAULT_NAME
}

export function markUsed(library, id) {
  return [...library.filter((sequence) => sequence.id === id), ...library.filter((sequence) => sequence.id !== id)]
}

export function renameSequence(library, id, name) {
  if (name.trim() === '') return library
  return change(library, id, () => ({ name: name.trim() }))
}

export function removeSequence(library, id) {
  return library.filter((sequence) => sequence.id !== id)
}

export function updateSteps(library, id, update) {
  return change(library, id, ({ steps }) => ({ steps: update(steps) }))
}

function change(library, id, changes) {
  return library.map((sequence) => (sequence.id === id ? { ...sequence, ...changes(sequence) } : sequence))
}

// `saved` é a lista atual; `legacy`, a sequência única das versões anteriores.
export function readLibrary(saved, legacy) {
  if (saved !== null) return readSequences(saved)
  const { steps, errors } = readSavedSteps(legacy)
  return { library: steps.length > 0 ? addSequence([], { name: DEFAULT_NAME, steps }) : [], errors }
}

function readSequences(saved) {
  const items = parse(saved)
  if (!Array.isArray(items)) return { library: [], errors: ['As sequências salvas estavam ilegíveis'] }

  const library = []
  const errors = []
  const ids = new Set()
  for (const item of items) {
    const name = typeof item?.name === 'string' && item.name.trim() ? item.name.trim() : DEFAULT_NAME
    if (!Array.isArray(item?.steps)) {
      errors.push(`${name}: a lista de etapas estava ilegível`)
      continue
    }
    const checked = checkSteps(item.steps, (number) => `${name}, etapa ${number}`)
    errors.push(...checked.errors)
    if (checked.steps.length === 0) continue
    const id = typeof item.id === 'string' && !ids.has(item.id) ? item.id : createId()
    ids.add(id)
    library.push({ id, name, steps: checked.steps })
  }
  return { library, errors: summarize(errors) }
}

export function exportLibrary(library) {
  return JSON.stringify(library.map(({ name, steps }) => ({ name, steps })), null, 2)
}

// Aceita o arquivo de uma sequência (lista de etapas) ou de todas (lista de sequências).
export function importSequences(text, fileName) {
  const items = parse(text)
  if (!Array.isArray(items) || !items.some((item) => item?.steps)) {
    const { steps, errors } = importSteps(text)
    return { sequences: errors.length > 0 ? [] : [{ name: nameFromFile(fileName), steps }], errors }
  }

  const checked = items.map((item, index) => checkSequence(item, index + 1))
  const errors = checked.flatMap((result) => result.errors)
  if (errors.length > 0) return { sequences: [], errors: summarize(errors) }
  return { sequences: checked.map(({ name, steps }) => ({ name, steps })), errors: [] }
}

function checkSequence(item, position) {
  const name = typeof item?.name === 'string' ? item.name.trim() : ''
  if (!name) return { errors: [`Sequência ${position}: falta o nome`] }
  if (!Array.isArray(item.steps) || item.steps.length === 0) return { errors: [`${name}: não tem nenhuma etapa`] }
  return { name, ...checkSteps(item.steps, (number) => `${name}, etapa ${number}`) }
}

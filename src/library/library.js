import { createId, readSavedSteps } from '../sequence/sequence'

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
  if (saved !== null) return { library: JSON.parse(saved), errors: [] }
  const { steps, errors } = readSavedSteps(legacy)
  return { library: steps.length > 0 ? addSequence([], { name: DEFAULT_NAME, steps }) : [], errors }
}

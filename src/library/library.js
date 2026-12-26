import { createId } from '../sequence/sequence'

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

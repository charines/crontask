export const MAX_NAME_LENGTH = 180

export function importSteps(text) {
  const items = JSON.parse(text)
  const errors = items.flatMap((item, index) => {
    const problems = problemsWith(item)
    return problems.length > 0 ? [`Etapa ${index + 1}: ${problems.join(' e ')}`] : []
  })
  return { steps: errors.length > 0 ? [] : items.map(toStep), errors }
}

function toStep({ id, name, durationSeconds, isBreak }) {
  const step = { id: id ?? createId(), name: name.trim(), durationSeconds: toSeconds(durationSeconds) }
  return isBreak === true ? { ...step, isBreak } : step
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

function problemsWith(item) {
  return [nameProblem(item?.name), durationProblem(item?.durationSeconds)].filter(Boolean)
}

function nameProblem(name) {
  if (typeof name !== 'string' || name.trim() === '') return 'falta o nome'
  if (name.trim().length > MAX_NAME_LENGTH) return `o nome passa de ${MAX_NAME_LENGTH} caracteres`
  return null
}

function durationProblem(value) {
  if (value === undefined || value === null || value === '') return 'falta a duração'
  const seconds = toSeconds(value)
  if (!Number.isFinite(seconds) || seconds <= 0) return 'a duração precisa ser um número maior que zero'
  return null
}

function toSeconds(value) {
  return typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN
}

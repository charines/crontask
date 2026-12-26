export const MAX_NAME_LENGTH = 180
// "Ambos os lados" acrescenta isto a um nome que já pode ter o tamanho máximo.
const SIDE_SUFFIX = / \((Direito|Esquerdo)\)$/
const MAX_ERRORS_SHOWN = 3

export function importSteps(text) {
  const items = parse(text)
  if (items === undefined) return rejected('O arquivo não é um JSON válido')
  if (!Array.isArray(items)) return rejected('O arquivo não tem uma lista de etapas')
  if (items.length === 0) return rejected('O arquivo não tem nenhuma etapa')

  const { steps, errors } = checkSteps(items)
  return { steps: errors.length > 0 ? [] : steps, errors: summarize(errors) }
}

export function readSavedSteps(text) {
  if (text === null) return { steps: [], errors: [] }
  const items = parse(text)
  if (!Array.isArray(items)) return rejected('A sequência salva estava ilegível')
  const { steps, errors } = checkSteps(items)
  return { steps, errors: summarize(errors) }
}

export function createSteps({ name, duration, bothSides, addRest, restDuration }) {
  const errors = [
    ['Atividade', problemsWith({ name, durationSeconds: duration })],
    ['Descanso', addRest ? [durationProblem(restDuration)].filter(Boolean) : []],
  ].flatMap(([label, problems]) => describeProblems(label, problems))
  if (errors.length > 0) return { steps: [], errors }

  const names = bothSides ? [`${name.trim()} (Direito)`, `${name.trim()} (Esquerdo)`] : [name]
  const steps = names.flatMap((activityName) => {
    const activity = toStep({ name: activityName, durationSeconds: duration })
    if (!addRest) return [activity]
    return [activity, toStep({ name: 'Descanso', durationSeconds: restDuration, isBreak: true })]
  })
  return { steps, errors: [] }
}

export function changeStep(step, { name, duration }) {
  const problems = problemsWith({ name, durationSeconds: duration })
  if (problems.length > 0) return { step, errors: describeProblems('Etapa', problems) }
  return { step: { ...step, name: name.trim(), durationSeconds: toSeconds(duration) }, errors: [] }
}

// Separa as etapas válidas dos erros; quem chama decide se aproveita as válidas.
export function checkSteps(items, labelOf = (number) => `Etapa ${number}`) {
  const steps = []
  const errors = []
  items.forEach((item, index) => {
    const problems = problemsWith(item)
    if (problems.length === 0) steps.push(toStep(item))
    errors.push(...describeProblems(labelOf(index + 1), problems))
  })
  return { steps, errors }
}

export function summarize(errors) {
  const hidden = errors.length - MAX_ERRORS_SHOWN
  if (hidden <= 0) return errors
  return [...errors.slice(0, MAX_ERRORS_SHOWN), `E mais ${hidden} ${hidden === 1 ? 'etapa' : 'etapas'} com erro`]
}

function rejected(error) {
  return { steps: [], errors: [error] }
}

export function parse(text) {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

// `stretch` é o número do alongamento no catálogo de sugestões, quando houver.
export function toStep({ name, durationSeconds, isBreak, stretch }) {
  return {
    id: createId(),
    name: name.trim(),
    durationSeconds: toSeconds(durationSeconds),
    ...(isBreak === true && { isBreak }),
    ...(Number.isInteger(stretch) && { stretch }),
  }
}

export function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

function describeProblems(label, problems) {
  return problems.length > 0 ? [`${label}: ${problems.join(' e ')}`] : []
}

function problemsWith(item) {
  return [nameProblem(item?.name), durationProblem(item?.durationSeconds)].filter(Boolean)
}

function nameProblem(name) {
  if (typeof name !== 'string' || name.trim() === '') return 'falta o nome'
  if (name.trim().replace(SIDE_SUFFIX, '').length > MAX_NAME_LENGTH) return `o nome passa de ${MAX_NAME_LENGTH} caracteres`
  return null
}

export function durationProblem(value) {
  if (value === undefined || value === null || value === '') return 'falta a duração'
  const seconds = toSeconds(value)
  if (!Number.isFinite(seconds) || seconds <= 0) return 'a duração precisa ser um número maior que zero'
  return null
}

function toSeconds(value) {
  return typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN
}

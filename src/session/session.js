const PREPARATION_MS = 5000
const PREPARATION = -1
// Até aqui, voltar leva à etapa anterior; depois disso, reinicia a atual.
const BACK_THRESHOLD_MS = 3000

export function start(steps, now) {
  return { steps: [...steps], index: PREPARATION, startedAt: now, pausedAt: null }
}

export function pause(session, now) {
  return { ...session, pausedAt: now }
}

export function resume(session, now) {
  return { ...session, startedAt: session.startedAt + (now - session.pausedAt), pausedAt: null }
}

export function skip(session, now) {
  const { steps, index } = settle(session, now)
  return moveTo(session, Math.min(index + 1, steps.length), now)
}

export function back(session, now) {
  const { index, startedAt } = settle(session, now)
  const goesToPrevious = index > 0 && clockOf(session, now) - startedAt <= BACK_THRESHOLD_MS
  return moveTo(session, goesToPrevious ? index - 1 : index, now)
}

export function read(session, now) {
  const { steps, index, startedAt, pausedAt } = settle(session, now)
  const isPaused = pausedAt !== null
  if (index === steps.length) return { phase: 'completed', secondsLeft: 0, isPaused }

  const elapsed = clockOf(session, now) - startedAt
  const secondsLeft = Math.ceil((durationOf(steps, index) - elapsed) / 1000)
  if (index === PREPARATION) return { phase: 'preparation', secondsLeft, isPaused }
  return { phase: 'step', stepIndex: index, secondsLeft, isPaused }
}

// Começa a etapa `index` por inteiro, sem tirar a sessão da pausa.
function moveTo(session, index, now) {
  return { ...session, index, startedAt: now, pausedAt: session.pausedAt === null ? null : now }
}

// Pausada, a sessão fica parada na hora em que parou.
function clockOf(session, now) {
  return session.pausedAt ?? now
}

function durationOf(steps, index) {
  return index === PREPARATION ? PREPARATION_MS : steps[index].durationSeconds * 1000
}

// Avança pelas etapas que já terminaram até a que está em curso em `now`.
function settle(session, now) {
  const { steps } = session
  const clock = clockOf(session, now)
  let { index, startedAt } = session
  while (index < steps.length && clock - startedAt >= durationOf(steps, index)) {
    startedAt += durationOf(steps, index)
    index += 1
  }
  return { ...session, index, startedAt }
}

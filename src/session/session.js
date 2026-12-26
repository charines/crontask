const PREPARATION_MS = 5000
const PREPARATION = -1

export function start(steps, now) {
  return { steps, index: PREPARATION, startedAt: now }
}

export function read(session, now) {
  const { steps, index, startedAt } = settle(session, now)
  if (index === steps.length) return { phase: 'completed', secondsLeft: 0, isPaused: false }
  const secondsLeft = Math.ceil((durationOf(steps, index) - (now - startedAt)) / 1000)
  if (index === PREPARATION) return { phase: 'preparation', secondsLeft, isPaused: false }
  return { phase: 'step', stepIndex: index, secondsLeft, isPaused: false }
}

function durationOf(steps, index) {
  return index === PREPARATION ? PREPARATION_MS : steps[index].durationSeconds * 1000
}

// Avança pelas etapas que já terminaram até a que está em curso em `now`.
function settle(session, now) {
  let { index, startedAt } = session
  while (index < session.steps.length && now - startedAt >= durationOf(session.steps, index)) {
    startedAt += durationOf(session.steps, index)
    index += 1
  }
  return { ...session, index, startedAt }
}

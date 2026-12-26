const PREPARATION_MS = 5000

export function start(steps, now) {
  return { steps, startedAt: now }
}

export function read(session, now) {
  const elapsed = now - session.startedAt
  if (elapsed < PREPARATION_MS) {
    return { phase: 'preparation', secondsLeft: (PREPARATION_MS - elapsed) / 1000, isPaused: false }
  }
  const remaining = session.steps[0].durationSeconds * 1000 - (elapsed - PREPARATION_MS)
  return { phase: 'step', stepIndex: 0, secondsLeft: remaining / 1000, isPaused: false }
}

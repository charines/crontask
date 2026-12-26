const PREPARATION_MS = 5000

export function start(steps, now) {
  return { steps, startedAt: now }
}

export function read(session, now) {
  const remaining = PREPARATION_MS - (now - session.startedAt)
  return { phase: 'preparation', secondsLeft: remaining / 1000, isPaused: false }
}

import { read } from './session'

const TICK_SECONDS = 3

export function cueBetween(previous, current) {
  const before = read(previous.session, previous.now)
  const after = read(current.session, current.now)
  if (after.phase === 'completed') return before.phase === 'completed' ? null : 'completed'
  // A sessão só vira outro objeto quando a pessoa toca num botão.
  if (current.session !== previous.session) return null
  if (after.stepIndex !== before.stepIndex) return 'step'
  if (after.secondsLeft !== before.secondsLeft && after.secondsLeft <= TICK_SECONDS) return 'tick'
  return null
}

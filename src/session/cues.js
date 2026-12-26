import { read } from './session'

const TICK_SECONDS = 3

export function cueBetween(previous, current) {
  const before = read(previous.session, previous.now)
  const after = read(current.session, current.now)
  if (after.secondsLeft !== before.secondsLeft && after.secondsLeft <= TICK_SECONDS) return 'tick'
  return null
}

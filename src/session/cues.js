import { read } from './session'

const TICK_SECONDS = 3
// Acima disto entre duas leituras, a página ficou parada (tela bloqueada).
const ABSENCE_MS = 1500

// Diz qual aviso dar entre dois momentos seguidos, `{ session, now }`:
// 'tick' nos segundos finais, 'step' na troca, 'completed' na conclusão ou null.
export function cueBetween(previous, current) {
  if (!previous.session || !current.session) return null
  const before = read(previous.session, previous.now)
  const after = read(current.session, current.now)
  const hasJustCompleted = after.phase === 'completed' && before.phase !== 'completed'

  // A sessão só vira outro objeto quando a pessoa toca num botão.
  if (current.session !== previous.session) return hasJustCompleted ? 'completed' : null
  if (current.now - previous.now > ABSENCE_MS) return null

  if (hasJustCompleted) return 'completed'
  if (after.stepIndex !== before.stepIndex) return 'step'
  if (after.secondsLeft !== before.secondsLeft && after.secondsLeft <= TICK_SECONDS) return 'tick'
  return null
}

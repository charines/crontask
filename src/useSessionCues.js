import { useEffect, useRef } from 'react'
import { cueBetween } from './session/cues'

// Chama `onCue` com cada aviso que a sessão pede entre uma leitura e outra.
export function useSessionCues(session, now, onCue) {
  const previous = useRef({ session: null, now })

  useEffect(() => {
    const current = { session, now }
    const cue = cueBetween(previous.current, current)
    previous.current = current
    if (cue) onCue(cue)
  }, [session, now, onCue])
}

const VOLUME = 0.6
const FADE_SECONDS = 0.01

// Notas de cada aviso: [frequência em Hz, início, duração em segundos].
const NOTES = {
  tick: [[880, 0, 0.12]],
  step: [[1320, 0, 0.4]],
  completed: [[1320, 0, 0.2], [1760, 0.25, 0.6]],
}

let context = null

// O navegador só libera som dentro de um toque da pessoa: chamar no clique.
export function enableSound() {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContext) return
  // Mistura os bipes com a música de outros apps (ADR 0002).
  if (navigator.audioSession) navigator.audioSession.type = 'transient'
  context?.close().catch(() => {})
  context = null
  try {
    context = new AudioContext()
    resume()
  } catch {
    // Sem som, a sessão segue normalmente.
  }
}

function resume() {
  context?.resume().catch(() => {})
}

// O iPhone interrompe o som quando a página sai da tela.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') resume()
})
// Às vezes ele só aceita voltar dentro de um toque.
document.addEventListener('click', resume)

export function playSound(cue) {
  if (!context) return
  for (const [frequency, offset, duration] of NOTES[cue]) {
    const startsAt = context.currentTime + offset
    const endsAt = startsAt + duration
    const oscillator = context.createOscillator()
    const volume = context.createGain()
    oscillator.frequency.value = frequency
    // Entrada e saída graduais evitam estalos.
    volume.gain.setValueAtTime(0, startsAt)
    volume.gain.linearRampToValueAtTime(VOLUME, startsAt + FADE_SECONDS)
    volume.gain.setValueAtTime(VOLUME, endsAt - FADE_SECONDS)
    volume.gain.linearRampToValueAtTime(0, endsAt)
    oscillator.connect(volume).connect(context.destination)
    oscillator.start(startsAt)
    oscillator.stop(endsAt)
  }
}

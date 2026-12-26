// Tempos em milissegundos: vibra, pausa, vibra.
const PATTERNS = { step: [250], completed: [250, 120, 250] }

// O iPhone não oferece vibração a páginas web; lá, não faz nada.
export function vibrate(cue) {
  if (PATTERNS[cue]) navigator.vibrate?.(PATTERNS[cue])
}

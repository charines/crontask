import { POSES } from './poses'

const SIDE = / \((Direito|Esquerdo)\)$/

// O que o timer desenha para uma etapa, ou null quando ela não tem desenho.
export function drawingOf(step) {
  if (!step || step.isBreak || !POSES.has(step.stretch)) return null
  const side = step.name.match(SIDE)?.[1]
  return {
    stretch: step.stretch,
    name: step.name.replace(SIDE, ''),
    side: side ? `Lado ${side.toLowerCase()}` : null,
    isMirrored: side === 'Esquerdo',
  }
}

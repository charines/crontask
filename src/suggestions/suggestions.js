import { toStep } from '../sequence/sequence'

export const MAX_REST_SECONDS = 60
const SIDE_CHANGE_SECONDS = 5

// Catálogo da spec #25: número, nome, segundos e se é feito dos dois lados.
const STRETCHES = new Map(
  [
    { number: 1, name: 'Pescoço (em movimento)', seconds: 15, bothSides: true },
    { number: 2, name: 'Braços à frente', seconds: 20, bothSides: false },
    { number: 3, name: 'Braços acima da cabeça', seconds: 20, bothSides: false },
    { number: 4, name: 'Braços para trás', seconds: 20, bothSides: false },
    { number: 5, name: 'Inclinação lateral', seconds: 20, bothSides: true },
    { number: 6, name: 'Peitoral com rotação', seconds: 20, bothSides: true },
    { number: 7, name: 'Ombros e costas com apoio', seconds: 20, bothSides: false },
    { number: 8, name: 'Costas na barra', seconds: 20, bothSides: false },
    { number: 9, name: 'Flexão à frente', seconds: 30, bothSides: false },
    { number: 10, name: 'Afundo para o quadril', seconds: 30, bothSides: true },
    { number: 11, name: 'Posterior sentado', seconds: 30, bothSides: true },
    { number: 12, name: 'Borboleta', seconds: 30, bothSides: false },
    { number: 13, name: 'Quadríceps sentado', seconds: 20, bothSides: true },
    { number: 14, name: 'Torção sentada', seconds: 30, bothSides: true },
    { number: 15, name: 'Perna elevada sentado', seconds: 30, bothSides: true },
    { number: 16, name: 'Glúteo sentado', seconds: 30, bothSides: true },
    { number: 17, name: 'Borboleta inclinada', seconds: 30, bothSides: false },
    { number: 18, name: 'Borboleta deitada', seconds: 30, bothSides: false },
    { number: 19, name: 'Torção deitada', seconds: 30, bothSides: true },
    { number: 20, name: 'Joelho no peito', seconds: 30, bothSides: true },
    { number: 21, name: 'Adutores com apoio', seconds: 30, bothSides: true },
    { number: 22, name: 'Posterior com apoio', seconds: 30, bothSides: true },
    { number: 23, name: 'Panturrilha na parede', seconds: 30, bothSides: true },
    { number: 24, name: 'Quadríceps em pé', seconds: 30, bothSides: true },
    { number: 25, name: 'Tríceps', seconds: 20, bothSides: true },
    { number: 26, name: 'Ombro cruzado', seconds: 20, bothSides: true },
    { number: 27, name: 'Antebraço', seconds: 20, bothSides: true },
    { number: 28, name: 'Cachorro olhando para baixo', seconds: 30, bothSides: false },
    { number: 29, name: 'Cobra', seconds: 20, bothSides: false },
    { number: 30, name: 'Postura da criança', seconds: 30, bothSides: false },
  ].map((stretch) => [stretch.number, stretch]),
)

export const SUGGESTIONS = [
  { kind: 'workout', name: 'Corrida', numbers: [23, 10, 13, 11, 16] },
  { kind: 'workout', name: 'Musculação', numbers: [4, 7, 5, 13, 11, 20] },
  { kind: 'workout', name: 'Natação', numbers: [3, 7, 4, 5, 19, 23] },
  { kind: 'workout', name: 'Jiu-jitsu', numbers: [1, 12, 10, 14, 16, 2] },
  { kind: 'region', name: 'Pescoço', numbers: [1] },
  { kind: 'region', name: 'Ombros, costas e braços', numbers: [2, 3, 7, 8, 25, 26, 27] },
  { kind: 'region', name: 'Peitoral e frente do ombro', numbers: [4, 6] },
  { kind: 'region', name: 'Tronco', numbers: [5, 29] },
  { kind: 'region', name: 'Posterior de coxa', numbers: [9, 11, 15, 22, 28] },
  { kind: 'region', name: 'Quadríceps', numbers: [13, 24] },
  { kind: 'region', name: 'Flexor do quadril', numbers: [10] },
  { kind: 'region', name: 'Adutores', numbers: [12, 17, 18, 21] },
  { kind: 'region', name: 'Glúteo e lombar', numbers: [14, 16, 19, 20, 30] },
  { kind: 'region', name: 'Panturrilha', numbers: [23] },
]

export function stretchesOf(suggestion) {
  return suggestion.numbers.map((number) => STRETCHES.get(number))
}

// Etapas novas a cada chamada: quem copia a sugestão pode alterá-las à vontade.
export function stepsOf(suggestion, restSeconds) {
  return stretchesOf(suggestion).flatMap((stretch, index) => {
    const needsRest = index > 0 && restSeconds > 0
    return [...(needsRest ? [breakStep('Descanso', restSeconds)] : []), ...sidesOf(stretch)]
  })
}

function sidesOf({ number: stretch, name, seconds, bothSides }) {
  if (!bothSides) return [toStep({ name, durationSeconds: seconds, stretch })]
  return [
    toStep({ name: `${name} (Direito)`, durationSeconds: seconds, stretch }),
    breakStep('Trocar de lado', SIDE_CHANGE_SECONDS),
    toStep({ name: `${name} (Esquerdo)`, durationSeconds: seconds, stretch }),
  ]
}

function breakStep(name, seconds) {
  return toStep({ name, durationSeconds: seconds, isBreak: true })
}

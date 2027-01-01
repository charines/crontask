import { toStep } from '../sequence/sequence'

export const MAX_REST_SECONDS = 60
export const DEFAULT_REST_SECONDS = 10
const SIDE_CHANGE_SECONDS = 5

// Catálogo da spec #25: número, nome, segundos, se é feito dos dois lados e como
// fazer (texto aprovado na spec #37).
const STRETCHES = new Map(
  [
    {
      number: 1, name: 'Pescoço (em movimento)', seconds: 15, bothSides: true,
      howTo: 'Incline a cabeça devagar para o lado, levando a orelha em direção ao ombro, e volte ao centro. Repita sem forçar.',
    },
    {
      number: 2, name: 'Braços à frente', seconds: 20, bothSides: false,
      howTo: 'Entrelace os dedos e estique os braços à frente, na altura dos ombros. Afaste as mãos do peito e arredonde o alto das costas.',
    },
    {
      number: 3, name: 'Braços acima da cabeça', seconds: 20, bothSides: false,
      howTo: 'Junte as mãos acima da cabeça e empurre para o alto, sem levantar os ombros até as orelhas.',
    },
    {
      number: 4, name: 'Braços para trás', seconds: 20, bothSides: false,
      howTo: 'Entrelace as mãos atrás do corpo, estique os braços e levante-os um pouco, com o peito aberto.',
    },
    {
      number: 5, name: 'Inclinação lateral', seconds: 20, bothSides: true,
      howTo: 'Em pé, com os pés afastados, leve um braço por cima da cabeça e incline o tronco para o lado oposto.',
    },
    {
      number: 6, name: 'Peitoral com rotação', seconds: 20, bothSides: true,
      howTo: 'Apoie a mão na parede, na altura do ombro, e gire o corpo devagar para o lado oposto.',
    },
    {
      number: 7, name: 'Ombros e costas com apoio', seconds: 20, bothSides: false,
      howTo: 'Segure um apoio firme, dê passos para trás e desça o tronco, com os braços esticados.',
    },
    {
      number: 8, name: 'Costas na barra', seconds: 20, bothSides: false,
      howTo: 'Segure uma barra bem fixa, dobre os joelhos e leve o quadril para trás, até sentir as costas.',
    },
    {
      number: 9, name: 'Flexão à frente', seconds: 30, bothSides: false,
      howTo: 'Em pé, dobre o corpo a partir do quadril e deixe a cabeça e os braços descerem. Dobre um pouco os joelhos, se precisar.',
    },
    {
      number: 10, name: 'Afundo para o quadril', seconds: 30, bothSides: true,
      howTo: 'Dê um passo largo à frente, apoie as mãos no chão e leve o quadril para baixo, com a outra perna esticada atrás.',
    },
    {
      number: 11, name: 'Posterior sentado', seconds: 30, bothSides: true,
      howTo: 'Sentado, estique uma perna e dobre a outra. Incline o tronco à frente, em direção ao pé esticado.',
    },
    {
      number: 12, name: 'Borboleta', seconds: 30, bothSides: false,
      howTo: 'Sentado, junte as solas dos pés, segure-os e deixe os joelhos descerem para os lados.',
    },
    {
      number: 13, name: 'Quadríceps sentado', seconds: 20, bothSides: true,
      howTo: 'Sentado, dobre uma perna com o pé para trás e mantenha a outra esticada. Apoie as mãos atrás e incline o tronco devagar. Pare se o joelho incomodar.',
    },
    {
      number: 14, name: 'Torção sentada', seconds: 30, bothSides: true,
      howTo: 'Sentado, cruze uma perna dobrada por cima da outra e gire o tronco para o lado do joelho dobrado.',
    },
    {
      number: 15, name: 'Perna elevada sentado', seconds: 30, bothSides: true,
      howTo: 'Sentado, segure uma perna com as mãos e levante-a, esticando até onde for confortável.',
    },
    {
      number: 16, name: 'Glúteo sentado', seconds: 30, bothSides: true,
      howTo: 'Sentado, abrace uma perna dobrada e traga-a em direção ao peito, com as costas retas.',
    },
    {
      number: 17, name: 'Borboleta inclinada', seconds: 30, bothSides: false,
      howTo: 'Na posição da borboleta, incline o tronco à frente a partir do quadril, sem forçar os joelhos.',
    },
    {
      number: 18, name: 'Borboleta deitada', seconds: 30, bothSides: false,
      howTo: 'Deitado de costas, junte as solas dos pés e deixe os joelhos caírem para os lados.',
    },
    {
      number: 19, name: 'Torção deitada', seconds: 30, bothSides: true,
      howTo: 'Deitado de costas, com os braços abertos, leve um joelho dobrado para o lado oposto. Mantenha os ombros no chão.',
    },
    {
      number: 20, name: 'Joelho no peito', seconds: 30, bothSides: true,
      howTo: 'Deitado de costas, abrace um joelho e traga-o em direção ao peito, com a outra perna esticada.',
    },
    {
      number: 21, name: 'Adutores com apoio', seconds: 30, bothSides: true,
      howTo: 'Em pé, apoie uma perna esticada de lado sobre um apoio firme e baixo. Incline-se de leve para o lado dela.',
    },
    {
      number: 22, name: 'Posterior com apoio', seconds: 30, bothSides: true,
      howTo: 'Em pé, apoie o calcanhar à frente sobre um apoio firme e incline o tronco, com as costas retas.',
    },
    {
      number: 23, name: 'Panturrilha na parede', seconds: 30, bothSides: true,
      howTo: 'Apoie as mãos na parede e estique uma perna atrás, com o calcanhar no chão. Dobre o joelho da frente.',
    },
    {
      number: 24, name: 'Quadríceps em pé', seconds: 30, bothSides: true,
      howTo: 'Em pé, com uma mão apoiada, segure o pé atrás do corpo e aproxime o calcanhar do glúteo. Mantenha os joelhos próximos.',
    },
    {
      number: 25, name: 'Tríceps', seconds: 20, bothSides: true,
      howTo: 'Leve uma mão às costas, por trás da cabeça, e puxe o cotovelo de leve com a outra.',
    },
    {
      number: 26, name: 'Ombro cruzado', seconds: 20, bothSides: true,
      howTo: 'Cruze um braço esticado na frente do peito e aproxime-o do corpo com o outro braço.',
    },
    {
      number: 27, name: 'Antebraço', seconds: 20, bothSides: true,
      howTo: 'Estique um braço à frente e puxe os dedos para trás, em direção a você, com a outra mão.',
    },
    {
      number: 28, name: 'Cachorro olhando para baixo', seconds: 30, bothSides: false,
      howTo: 'Apoie as mãos e os pés no chão e leve o quadril para o alto. Dobre um pouco os joelhos, se precisar.',
    },
    {
      number: 29, name: 'Cobra', seconds: 20, bothSides: false,
      howTo: 'Deitado de barriga para baixo, apoie as mãos e levante o peito, com o quadril no chão. Suba só até onde for confortável.',
    },
    {
      number: 30, name: 'Postura da criança', seconds: 30, bothSides: false,
      howTo: 'Ajoelhado, sente-se sobre os calcanhares e leve o tronco à frente, com os braços esticados no chão.',
    },
  ].map((stretch) => [stretch.number, stretch]),
)

export const SUGGESTIONS = [
  {
    kind: 'workout', name: 'Corrida', numbers: [23, 10, 13, 11, 16],
    headline: 'Alongamento para corrida', searchTitle: 'Alongamento depois da corrida',
    description: 'Alongue depois da corrida em cerca de 6 minutos, com 10 s de descanso: panturrilha, quadril, quadríceps, posterior e glúteo. Com desenhos e timer.',
  },
  {
    kind: 'workout', name: 'Musculação', numbers: [4, 7, 5, 13, 11, 20],
    headline: 'Alongamento para musculação', searchTitle: 'Alongamento depois da musculação',
    description: 'Alongue depois da musculação em cerca de 5 minutos, com 10 s de descanso: peitoral, ombros, tronco, quadríceps, posterior e glúteo. Com desenhos e timer.',
  },
  {
    kind: 'workout', name: 'Natação', numbers: [3, 7, 4, 5, 19, 23],
    headline: 'Alongamento para natação',
    description: 'Alongue depois da natação em cerca de 5 minutos, com 10 s de descanso: braços, ombros, costas, tronco e panturrilha. Com desenhos e timer.',
  },
  {
    kind: 'workout', name: 'Jiu-jitsu', numbers: [1, 12, 10, 14, 16, 2],
    headline: 'Alongamento para jiu-jitsu',
    description: 'Alongue depois do jiu-jitsu em cerca de 6 minutos, com 10 s de descanso: pescoço, adutores, quadril, glúteo e costas. Com desenhos e timer.',
  },
  {
    kind: 'region', name: 'Pescoço', numbers: [1],
    headline: 'Alongamento de pescoço',
    description: 'Um alongamento em movimento para o pescoço, com desenho, tempo de cada lado e timer para acompanhar no celular.',
  },
  {
    kind: 'region', name: 'Ombros, costas e braços', numbers: [2, 3, 7, 8, 25, 26, 27],
    headline: 'Alongamento de ombros, costas e braços',
    description: 'Sete alongamentos para ombros, costas e braços, com desenhos, tempo de cada um e timer para acompanhar no celular.',
  },
  {
    kind: 'region', name: 'Peitoral e frente do ombro', numbers: [4, 6],
    headline: 'Alongamento de peitoral e frente do ombro',
    description: 'Dois alongamentos para o peitoral e a frente do ombro, com desenhos, tempo de cada um e timer para acompanhar no celular.',
  },
  {
    kind: 'region', name: 'Tronco', numbers: [5, 29],
    headline: 'Alongamento de tronco',
    description: 'Dois alongamentos para a lateral do corpo e o abdômen, com desenhos, tempo de cada um e timer para acompanhar no celular.',
  },
  {
    kind: 'region', name: 'Posterior de coxa', numbers: [9, 11, 15, 22, 28],
    headline: 'Alongamento de posterior de coxa',
    description: 'Cinco alongamentos para a parte de trás da coxa, com desenhos, tempo de cada um e timer para acompanhar no celular.',
  },
  {
    kind: 'region', name: 'Quadríceps', numbers: [13, 24],
    headline: 'Alongamento de quadríceps',
    description: 'Dois alongamentos para a frente da coxa, com desenhos, tempo de cada um e timer para acompanhar no celular.',
  },
  {
    kind: 'region', name: 'Flexor do quadril', numbers: [10],
    headline: 'Alongamento de flexor do quadril',
    description: 'Um alongamento para a frente do quadril, com desenho, tempo de cada lado e timer para acompanhar no celular.',
  },
  {
    kind: 'region', name: 'Adutores', numbers: [12, 17, 18, 21],
    headline: 'Alongamento de adutores',
    description: 'Quatro alongamentos para a parte interna da coxa, com desenhos, tempo de cada um e timer para acompanhar no celular.',
  },
  {
    kind: 'region', name: 'Glúteo e lombar', numbers: [14, 16, 19, 20, 30],
    headline: 'Alongamento de glúteo e lombar',
    description: 'Cinco alongamentos para o glúteo e a lombar, com desenhos, tempo de cada um e timer para acompanhar no celular.',
  },
  {
    kind: 'region', name: 'Panturrilha', numbers: [23],
    headline: 'Alongamento de panturrilha',
    description: 'Um alongamento para a panturrilha, com desenho, tempo de cada lado e timer para acompanhar no celular.',
  },
]

export function stretchesOf(suggestion) {
  return suggestion.numbers.map((number) => STRETCHES.get(number))
}

// As mais parecidas: primeiro as que têm mais alongamentos em comum, depois as do
// mesmo tipo e, por fim, as vizinhas no catálogo.
export function relatedTo(suggestion, count = 3) {
  const position = SUGGESTIONS.indexOf(suggestion)
  const inCommon = ({ numbers }) => numbers.filter((number) => suggestion.numbers.includes(number)).length
  const isSameKind = ({ kind }) => Number(kind === suggestion.kind)
  const distance = (other) => Math.abs(SUGGESTIONS.indexOf(other) - position)
  return SUGGESTIONS.filter((other) => other !== suggestion)
    .sort((a, b) => inCommon(b) - inCommon(a) || isSameKind(b) - isSameKind(a) || distance(a) - distance(b))
    .slice(0, count)
}

// Etapas novas a cada chamada: quem copia a sugestão pode alterá-las à vontade.
export function stepsOf(suggestion, restSeconds) {
  return joinSuggestions([suggestion], restSeconds).steps
}

// As etapas que entram depois de `current`, as que a sequência já tem. Cada alongamento
// entra uma vez só, onde aparece primeiro.
export function joinSuggestions(suggestions, restSeconds, current = []) {
  const chosen = suggestions.flatMap(({ numbers }) => numbers)
  const present = new Set(current.map(({ stretch }) => stretch))
  const numbers = [...new Set(chosen)].filter((number) => !present.has(number))
  const followsActivity = current.length > 0 && !current.at(-1).isBreak
  const steps = numbers.flatMap((number, index) => {
    const needsRest = restSeconds > 0 && (index > 0 || followsActivity)
    return [...(needsRest ? [breakStep('Descanso', restSeconds)] : []), ...sidesOf(STRETCHES.get(number))]
  })
  return { steps, added: numbers.length, repeated: chosen.length - numbers.length }
}

// A sugestão que tem os mesmos alongamentos, na mesma ordem. Ajustar tempos e descansos não
// muda a resposta; pôr, tirar ou trocar alongamentos de lugar, sim.
export function suggestionOf(steps) {
  const numbers = new Set(steps.filter(({ isBreak }) => !isBreak).map(({ stretch }) => stretch))
  const order = [...numbers].join()
  return SUGGESTIONS.find((suggestion) => suggestion.numbers.join() === order)
}

export function joinedName([first, ...others]) {
  if (others.length === 0) return first.name
  return `${first.name} + ${others.length === 1 ? others[0].name : others.length}`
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

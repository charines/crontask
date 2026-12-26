import { SUGGESTIONS } from '../suggestions/suggestions'

export const ORIGIN = 'https://crontask.6essh.com.br'

const GENERAL_IMAGE = '/compartilhar/crontask.png'

const HOME = {
  path: '/',
  view: 'landing',
  title: 'CronTask: timer de alongamento e treino grátis',
  description:
    'Escolha um alongamento pronto ou monte a sua sequência. O timer conduz cada etapa, com desenhos e avisos sonoros. Grátis e sem cadastro.',
  image: GENERAL_IMAGE,
}

const SUGGESTION_LIST = {
  path: '/alongamento',
  view: 'suggestions',
  title: 'Alongamentos prontos com timer, por treino e por região',
  description:
    'Alongamentos para corrida, musculação, natação e jiu-jitsu, e para 10 regiões do corpo, com desenhos e timer. Grátis e sem cadastro.',
  image: GENERAL_IMAGE,
}

const ABOUT = {
  path: '/sobre',
  view: 'about',
  title: 'Sobre o CronTask: como funciona',
  description: 'O que o CronTask faz, como usar no celular e onde ficam os seus dados.',
  image: GENERAL_IMAGE,
}

export const NOT_FOUND = {
  path: null,
  view: 'notFound',
  title: 'Página não encontrada | CronTask',
  description: 'Este endereço não existe no CronTask.',
}

// As páginas públicas, com endereço próprio. Editar e treinar não têm.
export const PAGES = [HOME, SUGGESTION_LIST, ...SUGGESTIONS.map(suggestionPage), ABOUT]

export function pageAt(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return PAGES.find((page) => page.path === path) ?? NOT_FOUND
}

export function pathOf(suggestion) {
  return `${SUGGESTION_LIST.path}/${slugOf(suggestion.name)}`
}

function suggestionPage(suggestion) {
  const { kind, headline, searchTitle = headline, description, numbers } = suggestion
  return {
    path: pathOf(suggestion),
    view: 'suggestion',
    suggestion,
    title: kind === 'workout' ? `${searchTitle}: ${numbers.length} posições com timer` : `${searchTitle} com timer`,
    description,
    image: `/compartilhar/${slugOf(suggestion.name)}.png`,
  }
}

function slugOf(name) {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
}

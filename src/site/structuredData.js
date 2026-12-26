import { ORIGIN, pageAt } from './pages'

const COMPANY = { '@type': 'Organization', '@id': 'https://6essh.com.br/#empresa', name: '6ESSH', url: 'https://6essh.com.br' }
const HOME_URL = `${ORIGIN}/`

const BREADCRUMB_NAMES = { landing: 'CronTask', suggestions: 'Alongamentos prontos', about: 'Sobre o CronTask' }

// O que o Google lê sobre a página (schema.org). Só fatos: o app não tem nota nem
// avaliação. Se ele deixar de ser grátis, mudar o preço aqui.
export function structuredDataOf(page) {
  return { '@context': 'https://schema.org', '@graph': page.path === '/' ? appData(page) : [breadcrumbsOf(page)] }
}

function appData({ description }) {
  const publisher = { '@id': COMPANY['@id'] }
  return [
    COMPANY,
    { '@type': 'WebSite', name: 'CronTask', url: HOME_URL, inLanguage: 'pt-BR', publisher },
    {
      '@type': 'WebApplication',
      name: 'CronTask',
      url: HOME_URL,
      description,
      inLanguage: 'pt-BR',
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Android, iOS, Windows, macOS, Linux',
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'BRL' },
      publisher,
    },
  ]
}

function breadcrumbsOf(page) {
  const parents = page.view === 'suggestion' ? ['/', '/alongamento'] : ['/']
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [...parents.map(pageAt), page].map(({ path, view, suggestion }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: suggestion?.name ?? BREADCRUMB_NAMES[view],
      item: `${ORIGIN}${path}`,
    })),
  }
}

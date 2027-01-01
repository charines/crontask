import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { stepsOf } from '../suggestions/suggestions'
import { totalSeconds } from '../format'
import { PAGES } from './pages'
import { renderSite } from './site'

const files = renderSite(readFileSync('index.html', 'utf8'))
const only = (html, pattern) => {
  const found = [...html.matchAll(pattern)]
  expect(found).toHaveLength(1)
  return found[0][1]
}
const visibleText = (html) => html.replace(/^[\s\S]*<body>/, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')

const fileOf = (path) => files.get(path === '/' ? 'index.html' : `${path.slice(1)}.html`)
const linksIn = (html) => [...html.matchAll(/<a href="(\/[^"]*)"/g)].map(([, href]) => href)
const structuredData = (html) => JSON.parse(only(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))['@graph']
const typesOf = (html) => structuredData(html).map((item) => item['@type'])

describe('site gerado', () => {
  test('o título principal de cada página diz o que ela oferece', () => {
    const mainTitle = (path) => only(fileOf(path), /<h1[^>]*>([\s\S]*?)<\/h1>/g).replace(/<[^>]+>/g, '')
    expect(mainTitle('/')).toBe('CronTask timer de alongamento e treino')
    expect(mainTitle('/alongamento')).toBe('Alongamentos prontos')
    for (const { path, suggestion } of PAGES.filter(({ view }) => view === 'suggestion')) {
      expect(mainTitle(path)).toBe(suggestion.headline)
    }
  })

  test('título e descrição cabem no resultado do Google', () => {
    for (const { title, description } of PAGES) {
      expect(title.length, title).toBeLessThanOrEqual(60)
      expect(description.length, description).toBeLessThanOrEqual(155)
    }
  })

  test('o tempo prometido na descrição é o da sugestão com 10 s de descanso', () => {
    for (const { suggestion, description } of PAGES.filter(({ suggestion }) => suggestion?.kind === 'workout')) {
      const minutes = Math.round(totalSeconds(stepsOf(suggestion, 10)) / 60)
      expect(description).toContain(`cerca de ${minutes} minutos, com 10 s de descanso`)
    }
  })

  test('a página inicial explica o app e leva direto aos treinos', () => {
    const home = fileOf('/')
    expect(visibleText(home)).toContain('Escolha um alongamento pronto ou monte a sua sequência.')
    expect(linksIn(home)).toEqual(
      expect.arrayContaining(['/alongamento/corrida', '/alongamento/musculacao', '/alongamento/natacao', '/alongamento/jiu-jitsu']),
    )
  })

  test('o convite pelo WhatsApp já sai no HTML da página inicial', () => {
    expect(fileOf('/')).toMatch(/<a href="https:\/\/wa\.me\/\?text=[^"]*crontask\.6essh\.com\.br/)
  })

  test('cada sugestão leva à lista e a três outras sugestões', () => {
    for (const { path } of PAGES.filter(({ view }) => view === 'suggestion')) {
      const links = linksIn(fileOf(path))
      const others = links.filter((href) => href.startsWith('/alongamento/') && href !== path)
      expect(links, path).toContain('/alongamento')
      expect(new Set(others).size, path).toBe(3)
    }
  })

  test('os dados estruturados dizem o que é o app, sem inventar avaliação', () => {
    const home = structuredData(fileOf('/'))
    expect(home.map((item) => item['@type'])).toEqual(['Organization', 'WebSite', 'WebApplication'])
    expect(home[0]).toMatchObject({ name: '6ESSH', url: 'https://6essh.com.br' })
    expect(home[2]).toMatchObject({ name: 'CronTask', offers: { price: 0, priceCurrency: 'BRL' } })
    expect(JSON.stringify(home)).not.toMatch(/aggregateRating|review/i)
    expect(files.get('404.html')).not.toContain('ld+json')
  })

  test('os dados estruturados trazem o caminho até cada página', () => {
    for (const { path } of PAGES.slice(1)) expect(typesOf(fileOf(path))).toEqual(['BreadcrumbList'])
    const [{ itemListElement }] = structuredData(fileOf('/alongamento/corrida'))
    expect(itemListElement.map(({ position, name, item }) => [position, name, item])).toEqual([
      [1, 'CronTask', 'https://crontask.6essh.com.br/'],
      [2, 'Alongamentos prontos', 'https://crontask.6essh.com.br/alongamento'],
      [3, 'Corrida', 'https://crontask.6essh.com.br/alongamento/corrida'],
    ])
  })

  test('cada página tem um arquivo com título, descrição e endereço próprios', () => {
    for (const { path, title, description } of PAGES) {
      const html = files.get(path === '/' ? 'index.html' : `${path.slice(1)}.html`)
      expect(only(html, /<title>(.*?)<\/title>/g)).toBe(title)
      expect(only(html, /<meta name="description" content="(.*?)"/g)).toBe(description)
      expect(only(html, /<link rel="canonical" href="(.*?)"/g)).toBe(`https://crontask.6essh.com.br${path}`)
      expect(only(html, /<h1[ >][\s\S]*?(<\/h1>)/g)).toBeTruthy()
      expect(html).toContain('/src/main.jsx')
    }
  })

  test('o conteúdo está no HTML, visível, sem precisar de JavaScript', () => {
    const run = files.get('alongamento/corrida.html')
    const text = visibleText(run)
    expect(text).toContain('Alongamento para corrida')
    expect(text).toContain('Panturrilha na parede')
    expect(text).toContain('Dobre o joelho da frente.')
    expect(run).toContain('aria-label="Desenho: Panturrilha na parede"')
    for (const html of [...files].filter(([name]) => name.endsWith('.html')).map(([, content]) => content)) {
      expect(html).not.toMatch(/opacity:\s*0[;"]/)
    }
  })

  test('dá para chegar a todas as páginas pelos links', () => {
    const linksOf = (name) => [...files.get(name).matchAll(/<a href="(\/[^"]*)"/g)].map(([, href]) => href)
    const reached = ['/', ...linksOf('index.html'), ...linksOf('alongamento.html')]
    expect(new Set(reached)).toEqual(new Set(PAGES.map(({ path }) => path)))
  })

  test('o sitemap lista todas as páginas, e o robots aponta para ele', () => {
    const listed = [...files.get('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url)
    expect(listed).toEqual(PAGES.map(({ path }) => `https://crontask.6essh.com.br${path}`))
    expect(files.get('robots.txt')).toContain('Sitemap: https://crontask.6essh.com.br/sitemap.xml')
  })

  test('a página de erro fica fora do Google', () => {
    const html = files.get('404.html')
    expect(html).toContain('<meta name="robots" content="noindex"')
    expect(html).not.toContain('rel="canonical"')
    expect(visibleText(html)).toContain('Página não encontrada')
  })

  test('o link enviado leva título, descrição e imagem de cada página', () => {
    const images = new Set()
    for (const { path, title, description } of PAGES) {
      const html = files.get(path === '/' ? 'index.html' : `${path.slice(1)}.html`)
      expect(only(html, /<meta property="og:title" content="(.*?)"/g)).toBe(title)
      expect(only(html, /<meta property="og:description" content="(.*?)"/g)).toBe(description)
      expect(only(html, /<meta property="og:url" content="(.*?)"/g)).toBe(`https://crontask.6essh.com.br${path}`)
      const image = only(html, /<meta property="og:image" content="https:\/\/crontask\.6essh\.com\.br(.*?)"/g)
      expect(existsSync(`public${image}`), image).toBe(true)
      images.add(image)
    }
    // Uma por sugestão e uma geral.
    expect(images.size).toBe(15)
  })

  test('tem ícone para a Tela de Início e deixa dar zoom', () => {
    const home = files.get('index.html')
    expect(existsSync(`public${only(home, /<link rel="apple-touch-icon" href="(.*?)"/g)}`)).toBe(true)
    expect(home).not.toMatch(/user-scalable=no|maximum-scale/)
  })

  test('o material da indicação existe: QR code, imagem em pé e cartaz A4', () => {
    expect(readFileSync('public/compartilhar/qr.svg', 'utf8')).toMatch(/^<svg/)
    const image = readFileSync('public/compartilhar/convite.png')
    expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1080, 1920])
    expect(readFileSync('public/compartilhar/cartaz.pdf', 'latin1')).toMatch(/^%PDF/)
    expect(fileOf('/sobre')).toContain('href="/compartilhar/cartaz.pdf"')
  })
})

describe('cabeçalhos de segurança', () => {
  const rules = JSON.parse(readFileSync('vercel.json', 'utf8')).headers ?? []
  const headers = Object.fromEntries(rules.flatMap((rule) => rule.headers).map(({ key, value }) => [key, value]))

  test('valem para todos os endereços', () => {
    expect(rules.map(({ source }) => source)).toEqual(['/(.*)'])
    expect(headers).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    })
    expect(headers['Permissions-Policy']).toContain('camera=()')
  })

  test('a CSP libera só o site e exatamente os scripts escritos nas páginas', () => {
    const policy = headers['Content-Security-Policy'] ?? ''
    const scripts = [...files.values()].flatMap((html) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code]) => code))
    const hashes = new Set(scripts.map((code) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`))

    expect(hashes.size).toBe(1)
    expect(policy).toContain(`script-src 'self' ${[...hashes].join(' ')};`)
    expect(policy).toContain("default-src 'self'")
    expect(policy).toContain("frame-ancestors 'none'")
  })
})

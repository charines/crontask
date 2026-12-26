import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { PAGES } from './pages'
import { renderSite } from './site'

const files = renderSite(readFileSync('index.html', 'utf8'))
const only = (html, pattern) => {
  const found = [...html.matchAll(pattern)]
  expect(found).toHaveLength(1)
  return found[0][1]
}
const visibleText = (html) => html.replace(/^[\s\S]*<body>/, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')

describe('site gerado', () => {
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
})

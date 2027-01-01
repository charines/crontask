import { AnimatePresence } from 'framer-motion';
import { renderToStaticMarkup } from 'react-dom/server';
import Shell from '../components/Shell';
import AboutPage from '../pages/AboutPage';
import LandingPage from '../pages/LandingPage';
import NotFoundPage from '../pages/NotFoundPage';
import SuggestionPage from '../pages/SuggestionPage';
import SuggestionsPage from '../pages/SuggestionsPage';
import { DEFAULT_REST_SECONDS } from '../suggestions/suggestions';
import { NOT_FOUND, ORIGIN, PAGES } from './pages';
import { structuredDataOf } from './structuredData';

const VIEWS = {
  landing: () => <LandingPage library={[]} />,
  suggestions: () => <SuggestionsPage restSeconds={DEFAULT_REST_SECONDS} chosen={[]} />,
  suggestion: ({ suggestion }) => <SuggestionPage suggestion={suggestion} restSeconds={DEFAULT_REST_SECONDS} />,
  about: () => <AboutPage />,
  notFound: () => <NotFoundPage />,
};

// Quem já tem sequências não vê a tela de boas-vindas antes de o app abrir.
// Mudou o texto? O hash na CSP do vercel.json muda junto: o teste do site mostra o novo.
const HIDE_WELCOME = `<script>
      try {
        var saved = localStorage.getItem('crontask_sequences') || localStorage.getItem('crontask_activities');
        if (saved && saved !== '[]') document.documentElement.classList.add('returning');
      } catch (e) { /* sem acesso aos dados, mostra as boas-vindas */ }
    </script>`;

// Os arquivos públicos, pelo nome: uma página HTML por endereço, sitemap e robots.
export function renderSite(template) {
  return new Map([
    ...PAGES.map((page) => [page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`, renderPage(template, page)]),
    ['404.html', renderPage(template, NOT_FOUND)],
    ['sitemap.xml', renderSitemap()],
    ['robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`],
  ]);
}

function renderPage(template, page) {
  const content = renderToStaticMarkup(
    // Sem a animação de entrada, que deixaria o HTML transparente.
    <Shell data-prerendered="">
      <AnimatePresence initial={false}>{VIEWS[page.view](page)}</AnimatePresence>
    </Shell>
  );
  const head = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}" />`,
    ...(page.path ? publicTags(page) : ['<meta name="robots" content="noindex" />']),
    ...(page.path === '/' ? [HIDE_WELCOME] : []),
  ].join('\n    ');

  return [
    [/<title>[\s\S]*?<!-- fim da página -->/, head],
    ['<div id="root"></div>', `<div id="root">${content}</div>`],
  ].reduce(replaceOnce, template);
}

// O endereço oficial e o que aparece quando o link é enviado.
function publicTags(page) {
  const { path, title, description, image } = page;
  const properties = {
    'og:type': 'website',
    'og:site_name': 'CronTask',
    'og:locale': 'pt_BR',
    'og:url': `${ORIGIN}${path}`,
    'og:title': title,
    'og:description': description,
    'og:image': `${ORIGIN}${image}`,
    'og:image:width': '1200',
    'og:image:height': '630',
  };
  return [
    `<link rel="canonical" href="${ORIGIN}${path}" />`,
    ...Object.entries(properties).map(([name, content]) => `<meta property="${name}" content="${escapeHtml(content)}" />`),
    '<meta name="twitter:card" content="summary_large_image" />',
    // Sem "<", o texto não consegue fechar a tag antes da hora.
    `<script type="application/ld+json">${JSON.stringify(structuredDataOf(page)).replace(/</g, '\\u003c')}</script>`,
  ];
}

function replaceOnce(html, [mark, content]) {
  const changed = html.replace(mark, () => content);
  if (changed === html) throw new Error(`O index.html não tem ${mark}`);
  return changed;
}

function renderSitemap() {
  const urls = PAGES.map(({ path }) => `  <url><loc>${ORIGIN}${path}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

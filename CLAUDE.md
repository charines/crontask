# CronTask

## Fluxo de trabalho

Funcionalidade nova ou mudança de comportamento, mesmo pedida em linguagem
natural, segue as skills do fork do Matt Pocock: `grill-with-docs` →
`to-spec` (seams aprovados) → `to-tickets` (fatias aprovadas) → `implement`
(`tdd` nos seams combinados, depois `code-review`) → análise final → PR. Bug
começa por `diagnosing-bugs`. O que precisa do ok do Charles está na escada de
autonomia, abaixo.

- **Sessão nova:** `git submodule update --init --depth 1`, senão os symlinks
  de `.claude/skills/` ficam quebrados. Ver `.claude/skills/FLUXO_ORIGEM.md`.
- **Testes:** nenhum teste antes de os seams serem confirmados com o Charles.
  Vermelho antes do verde, uma fatia por vez, com `npm test`.
- **Escada de autonomia** (confiança do Charles no agente: 70%, desde 1/1/2027,
  depois da retro; antes, 50%; só o Charles muda o número):
  - **Com a spec e os seams aprovados, sem pedir de novo:** mostrar o plano de cada
    ticket e seguir, com TDD, até o PR, o merge e a conferência do site no ar.
  - **Merge pelo agente:** só com o check `ci` verde no último commit, conferido logo
    antes, e com a análise final feita. Vermelho, pendente ou ausente: parar e avisar.
    Até três PRs por rodada. Depois, conferir a publicação e avisar o Charles.
  - **O merge espera o teste do Charles no celular, pela prévia,** quando mexe em som,
    vibração, tela acesa ou compartilhar.
  - **Sempre com o ok do Charles:** spec, seams, textos públicos, decisão de produto que
    a spec não cobre, risco aceito na análise final e configuração na Vercel, no GitHub
    ou no DNS.
  - **Nunca, em nenhum degrau:** commit ou push direto na `main`, force-push, e senhas ou
    chaves no chat, no código ou nos logs (o Charles configura direto no serviço).
- **Análise final:** todo ticket termina com a análise de segurança e exposição de
  `docs/agents/security-review.md`, depois do `code-review` e antes do merge. O
  resultado vai no PR, em `## Segurança e exposição`.
- **Antes do PR:** `./scripts/preflight.sh` passando.
- **CI:** o GitHub Actions (`.github/workflows/ci.yml`) roda o `preflight.sh` em todo PR.
  Não dizer que os testes passaram no PR sem o check `ci` verde.

## Stack

- React 19 + Vite 7, JavaScript puro (sem TypeScript).
- Tailwind CSS 4 via `@tailwindcss/vite`, combinado com CSS vanilla em
  `src/index.css` (variáveis, animações, glassmorphism).
- Framer Motion para animações, Lucide React para ícones.
- ESLint 9 (flat config, `eslint.config.js`): `no-unused-vars` ignora
  identificadores em `PascalCase` (ex.: componentes importados e não
  usados diretamente no JSX via spread).
- Testes rápidos com Vitest + Testing Library (jsdom), em
  `src/**/*.test.{js,jsx}`: `npm test`.
- Testes E2E com Playwright (`tests/*.spec.js`): `npm run test:e2e`.
  O `playwright.config.js` usa o Chrome do sistema e **não tem
  `webServer`**; os specs assumem `http://localhost:5173` já rodando. O
  `scripts/preflight.sh` sobe e derruba o servidor, e roda tudo duas vezes: no
  desenvolvimento e no site gerado.

## Arquitetura

- `src/session/session.js` — motor da sessão, puro: não conhece React nem
  lê o relógio; toda função recebe `now`. Ver ADR 0001.
- `src/sequence/sequence.js` — regra única de etapa válida, usada pelo
  formulário, pela importação e pela leitura dos dados salvos.
- `src/library/library.js` — Minhas sequências: lista em ordem de uso, leitura
  dos dados salvos (inclusive do formato antigo) e arquivos. Pura.
- `src/suggestions/suggestions.js` — catálogo de alongamentos e sugestões, e a regra
  de juntar várias em uma sequência. Puro. A tela é `src/components/JoinPanel.jsx`.
- `src/site/pages.js` — as páginas públicas: endereço, título, descrição e imagem.
  Puro. `src/site/site.jsx` gera o HTML de cada uma no build (`scripts/prerender.mjs`,
  ver ADR 0003), com `sitemap.xml`, `robots.txt` e `404.html`;
  `src/site/structuredData.js` traz os dados estruturados (só fatos comprováveis). Não ler `window` nem
  `localStorage` ao renderizar `LandingPage`, `Suggestion*Page` e `AboutPage`.
- `scripts/share-images.mjs` — rodar à mão quando um desenho ou título mudar.
- `src/site/share.js` — a indicação: endereço e mensagem do convite. Puro. A tela é
  `src/components/Share.jsx`. O QR code, a imagem em pé e o cartaz saem de
  `scripts/share-invite.mjs`, rodado à mão quando o endereço, um desenho ou
  um texto mudar.
- `src/drawings/` — `poses.js` tem os 30 desenhos, em dados, pelo número do
  alongamento; `drawings.js` decide o que o timer desenha em cada etapa. Puros.
  Quem pinta é `src/components/StretchDrawing.jsx`. Só desenhos originais.
- `src/App.jsx` — estado da aplicação, relógio (`Date.now`) e alternância
  entre as views.
- `src/useScreenWakeLock.js` — mantém a tela acesa com a sessão correndo;
  sem suporte do aparelho, não faz nada.
- `src/session/cues.js` — regra pura dos avisos (bipe curto, troca e
  conclusão), ligada à tela por `src/useSessionCues.js`. `src/sound.js` toca
  (ver ADR 0002) e `src/vibration.js` vibra.
- `src/pages/` — views: `LandingPage` (Minhas sequências), `SuggestionsPage`,
  `SuggestionPage`, `AboutPage`, `NotFoundPage`, `ConfigPage`, `TimerPage` e
  `CompletionPage`.
- `public/treino_alongamento.json` — rotina padrão de alongamento,
  usada como import/export de exemplo.
- `design_backup/` — propostas visuais originais (HTML/PNG), não faz
  parte do app rodando.

## Convenções

- Os cabeçalhos de segurança ficam no `vercel.json` e valem também no `vite preview`.
  A CSP só libera o próprio site: script ou serviço de fora precisa entrar nela.
- Import/export de listas de atividades é feito em JSON — manter
  compatibilidade com o formato de `public/treino_alongamento.json` ao
  alterar a estrutura de dados de uma atividade.
- O app ocupa a altura da tela (`h-dvh`) e cada view rola por dentro. A
  variante `short:` do Tailwind compacta o timer em telas baixas.
- Persistência é só `localStorage` — não há backend. Dados salvos podem vir
  estragados: ler sempre com tratamento, nunca com `JSON.parse` direto.
  O navegador também pode bloquear ou encher: ler e gravar só por `src/storage.js`.

## Agent skills

### Issue tracker

GitHub Issues de `charines/crontask`, via `gh` (na nuvem, só REST). Ver `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` na raiz. Ver `docs/agents/domain.md`.

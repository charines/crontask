# CronTask — Documentação

## Visão geral

CronTask é um cronômetro de sequência de atividades (React 19 + Vite),
com estética glassmorphism dark. O fluxo principal:

1. **LandingPage** — apresentação inicial.
2. **ConfigPage** — montagem da lista de atividades (nome, duração,
   descanso entre etapas, opção "ambos os lados" para gerar duas
   atividades espelhadas), com import/export da lista em JSON.
3. **TimerPage** — execução da sequência: countdown de preparação,
   transição automática entre atividades, alerta visual nos últimos
   segundos, preview da próxima etapa, pausar, pular e voltar.
4. **CompletionPage** — conclusão da sessão, com repetir ou voltar.

A configuração é persistida em `localStorage`. Não há service worker:
abrir o app precisa de internet.

## Arquitetura

- `src/session/session.js` — motor da sessão, puro (ver
  `docs/adr/0001-sessao-segue-o-relogio-do-sistema.md`).
- `src/library/library.js` — Minhas sequências (lista, dados salvos e arquivos).
- `src/suggestions/suggestions.js` — catálogo de alongamentos e sugestões.
- `src/sequence/sequence.js` — regra de etapa válida (formulário, importação
  e dados salvos).
- `src/App.jsx` — estado central, relógio e orquestração entre as views.
- `src/useScreenWakeLock.js` — mantém a tela acesa durante a sessão.
- `src/session/cues.js`, `src/sound.js` e `src/vibration.js` — avisos sonoros
  e vibração (ver `docs/adr/0002-bipes-se-misturam-com-a-musica.md`).
- `src/pages/` — views: `LandingPage`, `SuggestionsPage`, `SuggestionPage`, `ConfigPage`, `TimerPage` e
  `CompletionPage`.
- `src/index.css` — sistema de design (variáveis CSS, animações,
  glassmorphism).
- `public/treino_alongamento.json` — rotina de alongamento padrão,
  usada como exemplo/import inicial.
- `tests/crontask.spec.js` — teste E2E Playwright do fluxo completo
  (criar sequência → rodar → validar countdown e transições).

## Testes

Testes rápidos (Vitest + Testing Library, em `src/**/*.test.{js,jsx}`),
usados no ciclo de TDD:

```bash
npm test               # uma vez
npm run test:watch     # contínuo
```

Os testes E2E (Playwright, em `tests/`) usam o Google Chrome do sistema. O
`playwright.config.js` não configura `webServer`: os specs assumem
`http://localhost:5173` já respondendo.
`scripts/preflight.sh` cuida de subir e derrubar o dev server em volta
da execução dos testes; para rodar manualmente:

```bash
npm run dev            # terminal 1
npm run test:e2e       # terminal 2
```

## Scripts (`scripts/`)

- `preflight.sh` — testes rápidos → E2E → lint → build → mirror. Qualquer falha
  interrompe com exit code != 0.
- `mirror.sh` — sincroniza esta pasta (`docs/`) para
  `~/Obsidian/Memorias/crontask/`.
- `snapshot.sh` — gera snapshot do código em `/tmp/` para análise
  externa.

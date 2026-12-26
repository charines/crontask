# As páginas públicas saem prontas do build

Cada endereço público (`/`, `/alongamento`, as 14 sugestões e `/sobre`) vira um arquivo HTML com título, descrição e conteúdo próprios, gerado depois do `vite build` a partir dos mesmos componentes do app. Robôs que não executam JavaScript leem tudo, e continuamos sem servidor. Ao carregar, o app substitui esse conteúdo por inteiro.

## Opções consideradas

- **Só o app, montado no navegador**: o HTML chega vazio, e nem todo robô executa JavaScript.
- **Framework com renderização no servidor**: reescreveria o app para ganhar 17 páginas fixas.

## Consequências

- Os componentes das páginas públicas precisam renderizar fora do navegador: nada de `window` ou `localStorage` durante a renderização. O build falha se isso acontecer.
- O HTML de `/` é sempre o de boas-vindas. Um script curto o esconde de quem já tem sequências, até o app abrir.
- Os endereços já publicados não mudam de nome: o nome da sugestão forma o endereço.
- As imagens do link são geradas à mão com `scripts/share-images.mjs` e ficam no repositório, porque a Vercel não tem o Chrome.

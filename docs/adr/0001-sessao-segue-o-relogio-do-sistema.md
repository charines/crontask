# A sessão segue o relógio do sistema

O ponto da sessão é calculado pela diferença entre a hora atual e a hora de início (`Date.now`), e não contando tiques. Assim, com a tela bloqueada ou a aba em segundo plano, o treino continua no tempo real e a volta mostra a etapa certa.

## Opções consideradas

- **Contar tiques de `setInterval`** (como era): o navegador atrasa ou suspende os tiques em segundo plano, e a sessão fica para trás.
- **Pausar sozinha ao sair da tela**: nada é pulado, mas o treino para sempre que a tela apaga.
- **`performance.now`**: não é afetado por ajuste de hora, mas pode parar enquanto o aparelho dorme, justamente o caso a cobrir.

## Consequências

Mudar a hora do aparelho no meio de uma sessão bagunça a contagem. Aceitamos por ser raro.

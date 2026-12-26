# CronTask

Cronômetro que conduz uma pessoa por uma lista de etapas com tempo marcado, como treinos, alongamentos e rotinas curtas.

## Language

### Montagem

**Sequência**:
A lista ordenada de etapas que a pessoa monta, salva, importa e exporta.
_Avoid_: Treino, rotina, lista de tarefas

**Etapa**:
Um item da sequência, com nome e duração. É sempre uma atividade ou um descanso.
_Avoid_: Tarefa, processo, passo

**Atividade**:
Etapa em que a pessoa executa algo.
_Avoid_: Exercício, tarefa

**Descanso**:
Etapa de pausa entre atividades. Conta como etapa em tudo.
_Avoid_: Intervalo, pausa (pausar é parar a sessão)

### Execução

**Sessão**:
Uma execução da sequência, da preparação à conclusão.
_Avoid_: Treino, processo

**Preparação**:
Os 5 segundos antes da primeira etapa. Não é uma etapa.
_Avoid_: Pré-início, countdown

**Conclusão**:
O fim da sessão, quando a última etapa termina ou é pulada. Sair antes disso não é concluir.
_Avoid_: Término, encerramento

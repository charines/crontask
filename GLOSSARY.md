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

**Minhas sequências**:
As sequências da pessoa, cada uma com nome, guardadas só no aparelho dela.
_Avoid_: Biblioteca, favoritos

### Sugestões

**Sugestão**:
Modelo pronto que o app oferece, por treino ou região do corpo. Nunca muda: usar uma sugestão é copiá-la para Minhas sequências.
_Avoid_: Sequência padrão, template

**Juntar sugestões**:
Copiar uma ou mais sugestões, na ordem escolhida, para uma única sequência da pessoa. Cada alongamento entra uma vez só.
_Avoid_: Carrinho, combo, mesclar

**Alongamento**:
Item do catálogo de sugestões, com número, tempo e lados. Na sequência, vira uma ou duas atividades.
_Avoid_: Exercício

**Página da sugestão**:
O endereço público de uma sugestão, como `/alongamento/corrida`. Editar e treinar não têm endereço.
_Avoid_: Landing, artigo

**Indicação**:
Convite para outra pessoa usar o CronTask, por mensagem, QR code, imagem ou cartaz. Nunca leva as sequências de quem indica.
_Avoid_: Divulgação, referral

**Desenho**:
Figura original de um alongamento, espelhada no lado esquerdo. A atividade encontra o seu pelo número do alongamento.
_Avoid_: Imagem, foto

**Troca de lado**:
Descanso de 5 segundos entre o lado direito e o esquerdo de um alongamento.
_Avoid_: Intervalo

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

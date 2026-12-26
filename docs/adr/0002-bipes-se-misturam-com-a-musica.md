# Os bipes se misturam com a música

Os avisos tocam por cima da música de outros apps, sem pará-la. No iPhone, isso significa que a chave de silencioso pode calar os bipes: o Safari não garante as duas coisas ao mesmo tempo, e quem treina costuma treinar com música.

## Opções consideradas

- **Sessão de áudio `playback`**: toca mesmo no silencioso, mas pode parar a música.
- **Elemento `<audio>`**: também ignora a chave, com o mesmo risco para a música.

## Consequências

Para ouvir os bipes no iPhone, a chave de silencioso precisa estar desligada. A escolha foi feita sem teste no aparelho; a página da branch `vibe/teste-som` compara as opções.

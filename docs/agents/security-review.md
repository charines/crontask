# Análise final: segurança e exposição

A última etapa de todo ticket, depois do `code-review` e antes do merge. Olha o diff e o que ele muda no site publicado. Só leitura e testes locais: nenhum ataque em produção.

## O que conferir

1. **Segredos e dados pessoais:** nada no código, nos testes, nas imagens, nos logs nem nos commits do PR. Achou um segredo? Parar e avisar o Charles: trocar a chave vem antes de limpar o histórico.
2. **O que fica público:** arquivo novo em `public/`, endereço novo, texto do HTML pronto, dados estruturados, source maps e o próprio texto do PR (o repositório é público).
3. **Dados da pessoa:** o que passa a ser guardado, onde, e se algo sai do aparelho. Se mudar, a seção Privacidade da página Sobre muda junto, com o texto aprovado pelo Charles.
4. **Entradas:** endereço, formulário, arquivo importado e dados salvos são validados e aparecem só como texto. Estragado, enorme ou bloqueado não derruba o app.
5. **Terceiros:** nenhuma chamada a outro site. Dependência nova tem motivo, e `npm audit` não mostra falhas.
6. **Cabeçalhos e CI:** a CSP não foi afrouxada sem motivo escrito, e o workflow não ganhou permissão nem segredo.
7. **Quando houver servidor, login ou assinatura:** esta lista não basta. Antes da primeira entrega, acrescentar permissões entre usuários, sessão, limite de tentativas, webhooks, cobrança e exclusão de dados.

## Como registrar

No PR, em `## Segurança e exposição`: o que foi conferido, o que não se aplica e o que não deu para verificar. Cada falha traz arquivo e linha, como seria explorada, impacto e gravidade, sem inflar.

- **Crítica, alta ou média:** corrigir antes do merge, com um teste que falhe antes.
- **Baixa:** corrigir no PR ou abrir issue. Deixar como está só com o ok do Charles.

O repositório é público: falha séria ainda no ar vai para o Charles em particular, não para o PR nem para issue.

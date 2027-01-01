# CronTask - Cronômetro de Atividades Premium

Uma aplicação web moderna e minimalista para gerenciar sequências de atividades com foco em produtividade e exercícios. Desenvolvida em **React 19** com uma estética de alto nível (Glassmorphism Dark).

![Visual Demo](design_backup/cronometro.png)

## ✨ Funcionalidades Principais

- 📝 **Sequência Personalizada**: Adicione etapas com descrições de até 180 caracteres.
- ⏱️ **Cronômetro Inteligente**: Tempo definido em segundos para precisão total em treinos curtos e rotinas rápidas.
- 🔄 **Fluxo de Execução Automatizado**:
  - Countdown de 5 segundos para preparação antes do início.
  - Transição automática entre etapas, no tempo real mesmo com a tela bloqueada.
  - Tela de conclusão, com opção de repetir.
- 🚨 **Alertas Visuais**: A tela pulsa nos últimos 5 segundos de cada atividade para te alertar sem precisar olhar fixamente.
- 🔮 **Previsão da Próxima Etapa**: Saiba o que vem a seguir através de um card informativo durante a sessão ativa.
- 💾 **Persistência Local**: Suas sequências ficam salvas só no navegador deste aparelho (`localStorage`). Para abrir o app é preciso internet.
- 🔔 **Avisos Sonoros**: Bipes nos 3 segundos finais, na troca de etapa e na conclusão, por cima da sua música. No iPhone, a chave de silencioso precisa estar desligada. No Android, também vibra.
- 🤸 **Sugestões de Alongamento**: 14 modelos por treino ou região do corpo. Usar um modelo cria uma cópia sua, que você ajusta à vontade.
- 🗂️ **Minhas Sequências**: Guarde várias, com nome, e salve todas em um arquivo para levar a outro aparelho.
- 📣 **Indicação**: Convide pelo WhatsApp, por QR code, link ou imagem, e baixe o cartaz A4 para o espaço de treino.
- 📱 **Tela Acesa**: O celular não apaga a tela durante a sessão, nos navegadores que permitem.

## 🛠️ Stack Tecnológica

- **Core**: React 19 + Vite
- **Estilização**: CSS Vanilla (Variáveis, Flexbox/Grid) + Tailwind CSS para utilitários.
- **Animações**: Framer Motion
- **Ícones**: Lucide React
- **Testes**: Playwright (E2E)

## 🚀 Como Iniciar

### Pré-requisitos
- Node.js (v18+)
- npm ou yarn

### Instalação
```bash
# Clone o projeto (se aplicável) e entre na pasta
# Instale as dependências
npm install
```

### Execução Local
```bash
npm run dev
```
Acesse `http://localhost:5173`

## 🧪 Testes Automatizados (E2E)

O projeto conta com um plano de testes robusto utilizando **Playwright** para garantir que o cronômetro e a persistência nunca falhem.

Para executar os testes:
```bash
# Inicie o app em um terminal
npm run dev

# Em outro terminal, execute os testes
npx playwright test
```

## 📖 Estrutura de Pastas

- `/src/App.jsx`: Estado da aplicação e troca de telas.
- `/src/session/session.js`: Motor da sessão (contagem, pausar, pular, voltar).
- `/src/index.css`: Sistema de design (Variáveis, Animações e Glassmorphism).
- `/tests/`: Scripts de teste E2E.
- `/design_backup/`: Propostas visuais originais.

---
Desenvolvido com foco em UX e Design de interface.

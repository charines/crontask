import { ORIGIN, pathOf } from './pages'

const FREE = 'É grátis e não precisa de cadastro.'

// A indicação: o endereço e a mensagem para convidar outra pessoa. Quem usou uma
// sugestão indica a página dela; sem sugestão, o app. Nunca leva as sequências da pessoa.
export function inviteTo(suggestion = null) {
  const url = `${ORIGIN}${suggestion ? pathOf(suggestion) : '/'}`
  const text = suggestion
    ? `Fiz este alongamento no CronTask: ${suggestion.headline}, com desenhos e o tempo de cada posição. ${FREE} ${url}`
    : `Estou usando o CronTask para alongar: ele marca o tempo de cada posição, com desenhos. ${FREE} ${url}`
  // Sem número: o WhatsApp pergunta para quem enviar.
  return { url, whatsappUrl: `https://wa.me/?text=${encodeURIComponent(text)}` }
}

import { ORIGIN } from './pages'

const INVITE = `Estou usando o CronTask para alongar: ele marca o tempo de cada posição, com desenhos. É grátis e não precisa de cadastro. ${ORIGIN}/`

// Sem número: o WhatsApp pergunta para quem enviar.
export const WHATSAPP_INVITE_URL = `https://wa.me/?text=${encodeURIComponent(INVITE)}`

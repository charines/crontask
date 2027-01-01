import React from 'react';
import { motion } from 'framer-motion';
import HealthNotice from '../components/HealthNotice';
import PageHeader from '../components/PageHeader';
import PageLink from '../components/PageLink';
import Share from '../components/Share';

function Section({ title, children }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <div className="mt-2 space-y-3 leading-relaxed text-slate-300">{children}</div>
    </section>
  );
}

export default function AboutPage({ onNavigate, onBack }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 min-h-0 flex flex-col bg-background-dark"
    >
      <PageHeader title="Sobre o CronTask" backTo="/" backLabel="Voltar para o início" onBack={onBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar px-6 pt-6 pb-10">
        <p className="text-lg leading-relaxed text-white">
          O CronTask é um timer que conduz o seu alongamento ou treino, etapa por etapa. Ele é grátis e não pede cadastro.
        </p>

        <Section title="O que ele faz">
          <ul className="list-disc pl-5 space-y-2">
            <li>Traz 14 sugestões de alongamento, por treino e por região do corpo, com o desenho de cada posição.</li>
            <li>Conta o tempo de cada etapa, o descanso e a troca de lado, com avisos sonoros.</li>
            <li>Deixa você montar as suas próprias sequências.</li>
          </ul>
        </Section>

        <Section title="Como usar">
          <ol className="list-decimal pl-5 space-y-2">
            <li>Escolha uma sugestão ou crie a sua sequência.</li>
            <li>Ajuste os tempos, se quiser.</li>
            <li>Toque em iniciar e siga os desenhos e os bipes.</li>
          </ol>
          <p>No iPhone, desligue o modo silencioso para ouvir os bipes.</p>
        </Section>

        <Section title="Onde ficam os seus dados">
          <p>
            As suas sequências ficam só no seu aparelho. Se você limpar os dados do navegador, elas se perdem. Para
            guardar uma cópia ou levar para outro celular, use “Salvar todas em arquivo”.
          </p>
        </Section>

        <Section title="Privacidade">
          <p>O CronTask não tem cadastro, anúncios nem rastreadores.</p>
          <p>
            Para entregar as páginas, a Vercel, que hospeda o site, recebe dados técnicos de cada acesso, como o endereço IP,
            a localização aproximada e o tipo de aparelho.
          </p>
          <p>
            Para dúvidas ou pedidos sobre os seus dados, fale com a gente pelo{' '}
            <a href="https://6essh.com.br" className="font-semibold text-primary underline">site da 6ESSH</a>.
          </p>
        </Section>

        <Section title="Alongue com cuidado">
          <HealthNotice />
        </Section>

        <Section title="Quem faz">
          <p>
            O CronTask é feito pela <a href="https://6essh.com.br" className="font-semibold text-primary underline">6ESSH</a>.
          </p>
        </Section>

        <Section title="Para o seu espaço de treino">
          <p>Imprima o cartaz em A4, com o QR code que abre o CronTask, e deixe onde as pessoas alongam.</p>
          <a href="/compartilhar/cartaz.pdf" className="inline-flex min-h-11 items-center font-semibold text-primary underline">
            Baixar o cartaz (PDF)
          </a>
        </Section>

        <PageLink
          to="/alongamento"
          onNavigate={onNavigate}
          className="mt-10 block w-full py-4 rounded-xl bg-primary text-center text-background-dark font-black"
        >
          Ver alongamentos
        </PageLink>
        <div className="mt-4">
          <Share />
        </div>
      </div>
    </motion.div>
  );
}

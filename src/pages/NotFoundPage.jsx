import React from 'react';
import { motion } from 'framer-motion';
import PageLink from '../components/PageLink';

export default function NotFoundPage({ onNavigate }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 px-8 text-center bg-background-dark"
    >
      <h1 className="text-3xl font-black tracking-tight text-white">Página não encontrada</h1>
      <p className="text-slate-300">Este endereço não existe. Veja os alongamentos prontos ou volte ao início.</p>
      <div className="w-full space-y-3">
        <PageLink to="/alongamento" onNavigate={onNavigate} className="block w-full py-4 rounded-xl bg-primary text-background-dark font-black">
          Ver alongamentos
        </PageLink>
        <PageLink to="/" onNavigate={onNavigate} className="block w-full py-4 rounded-xl border border-white/10 text-white font-bold">
          Ir para o início
        </PageLink>
      </div>
    </motion.div>
  );
}

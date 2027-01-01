import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CircleCheck, RotateCcw } from 'lucide-react';
import Share from '../components/Share';

export default function CompletionPage({ stepCount, suggestion, onRepeat, onBack }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col items-center p-8 bg-background-dark"
    >
      <div className="flex-1 shrink-0 flex flex-col items-center justify-center text-center pb-8">
        <div className="mb-6 p-4 rounded-3xl bg-primary/10 border border-primary/20">
          <CircleCheck size={48} className="text-primary" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Sequência concluída!</h1>
        <p className="text-slate-400 mt-3">
          {stepCount} {stepCount === 1 ? 'etapa' : 'etapas'} no total
        </p>
      </div>

      <div className="w-full shrink-0 space-y-4">
        <button
          onClick={onRepeat}
          className="w-full bg-primary text-background-dark font-black py-5 rounded-2xl flex items-center justify-center gap-3 shadow-[0_10px_40px_rgba(17,212,115,0.3)] active:scale-[0.98] transition-all"
        >
          <RotateCcw size={24} />
          <span className="text-lg uppercase tracking-wider">Repetir</span>
        </button>
        <button
          onClick={onBack}
          className="w-full bg-white/5 border border-white/10 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all"
        >
          <ArrowLeft size={24} />
          <span className="text-lg uppercase tracking-wider">Voltar</span>
        </button>
        <Share suggestion={suggestion} />
      </div>
    </motion.div>
  );
}

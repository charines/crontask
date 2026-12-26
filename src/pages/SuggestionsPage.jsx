import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PageLink from '../components/PageLink';
import { formatDuration, totalSeconds } from '../format';
import { pathOf } from '../site/pages';
import { stepsOf, SUGGESTIONS } from '../suggestions/suggestions';

const SECTIONS = [
  { kind: 'workout', title: 'Por treino', hint: 'Faça depois do treino' },
  { kind: 'region', title: 'Por região do corpo' },
];

export default function SuggestionsPage({ restSeconds, onNavigate, onBack }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 min-h-0 flex flex-col bg-background-dark"
    >
      <PageHeader title="Alongamentos prontos" backTo="/" backLabel="Voltar para a lista" onBack={onBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-10">
        <p className="pt-6 leading-relaxed text-slate-300">
          Escolha pelo treino que você acabou de fazer ou pela região do corpo que quer alongar. Cada sugestão mostra os
          desenhos, o tempo de cada posição e o tempo total.
        </p>
        {SECTIONS.map(({ kind, title, hint }) => (
          <section key={kind} className="pt-6">
            <h2 className="text-lg font-bold text-white">{title}</h2>
            {hint && <p className="text-sm text-primary mt-0.5">{hint}</p>}
            <div className="mt-3 space-y-2">
              {SUGGESTIONS.filter(suggestion => suggestion.kind === kind).map(suggestion => (
                <PageLink
                  key={suggestion.name}
                  to={pathOf(suggestion)}
                  onNavigate={onNavigate}
                  className="w-full min-h-14 flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-left hover:border-primary/40 active:scale-[0.99] transition-all"
                >
                  <span className="flex-1 font-semibold text-white">{suggestion.name}</span>{' '}
                  <span className="text-sm text-slate-400 whitespace-nowrap">
                    {formatDuration(totalSeconds(stepsOf(suggestion, restSeconds)))}
                  </span>
                  <ChevronRight size={18} className="text-slate-500 shrink-0" />
                </PageLink>
              ))}
            </div>
          </section>
        ))}
      </div>
    </motion.div>
  );
}

import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Plus } from 'lucide-react';
import JoinPanel from '../components/JoinPanel';
import PageHeader from '../components/PageHeader';
import PageLink from '../components/PageLink';
import { formatDuration, totalSeconds } from '../format';
import { pathOf } from '../site/pages';
import { stepsOf, SUGGESTIONS } from '../suggestions/suggestions';

const SECTIONS = [
  { kind: 'workout', title: 'Por treino', hint: 'Faça depois do treino' },
  { kind: 'region', title: 'Por região do corpo' },
];

// `position` é a ordem em que a sugestão entra, ou 0 quando não foi escolhida.
function ChooseButton({ name, position, onClick }) {
  const isChosen = position > 0;
  return (
    <button
      onClick={onClick}
      aria-pressed={isChosen}
      aria-label={isChosen ? `Escolher ${name}, na posição ${position}` : `Escolher ${name}`}
      className={`w-12 shrink-0 flex items-center justify-center rounded-xl border font-black transition-colors ${
        isChosen ? 'border-primary bg-primary text-background-dark' : 'border-white/20 text-slate-500 hover:border-primary/40'
      }`}
    >
      {isChosen ? position : <Plus size={20} />}
    </button>
  );
}

export default function SuggestionsPage({ restSeconds, chosen, onToggle, onChangeRest, library, onCreate, onAddTo, onNavigate, onBack }) {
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
          desenhos, o tempo de cada posição e o tempo total. Para juntar várias em uma só, marque as que quiser.
        </p>
        {SECTIONS.map(({ kind, title, hint }) => (
          <section key={kind} className="pt-6">
            <h2 className="text-lg font-bold text-white">{title}</h2>
            {hint && <p className="text-sm text-primary mt-0.5">{hint}</p>}
            <div className="mt-3 space-y-2">
              {SUGGESTIONS.filter(suggestion => suggestion.kind === kind).map(suggestion => (
                <div key={suggestion.name} className="flex items-stretch gap-2">
                  <PageLink
                    to={pathOf(suggestion)}
                    onNavigate={onNavigate}
                    className="flex-1 min-w-0 min-h-14 flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-left hover:border-primary/40 active:scale-[0.99] transition-all"
                  >
                    <span className="flex-1 font-semibold text-white">{suggestion.name}</span>{' '}
                    <span className="text-sm text-slate-400 whitespace-nowrap">
                      {formatDuration(totalSeconds(stepsOf(suggestion, restSeconds)))}
                    </span>
                    <ChevronRight size={18} className="text-slate-500 shrink-0" />
                  </PageLink>
                  <ChooseButton name={suggestion.name} position={chosen.indexOf(suggestion) + 1} onClick={() => onToggle(suggestion)} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {chosen.length > 0 && (
        <JoinPanel
          chosen={chosen}
          restSeconds={restSeconds}
          onChangeRest={onChangeRest}
          library={library}
          onCreate={onCreate}
          onAddTo={onAddTo}
        />
      )}
    </motion.div>
  );
}

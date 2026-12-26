import React from 'react';
import { motion } from 'framer-motion';
import { Copy } from 'lucide-react';
import HealthNotice from '../components/HealthNotice';
import PageHeader from '../components/PageHeader';
import StretchDrawing from '../components/StretchDrawing';
import { formatDuration, totalSeconds } from '../format';
import { MAX_REST_SECONDS, stepsOf, stretchesOf } from '../suggestions/suggestions';

export default function SuggestionPage({ suggestion, restSeconds, onChangeRest, onUse, onBack }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 min-h-0 flex flex-col bg-background-dark"
    >
      <PageHeader title={suggestion.name} backLabel="Voltar para as sugestões" onBack={onBack} />

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-white">{suggestion.headline}</h2>
        <HealthNotice />
        <ol className="mt-5 divide-y divide-white/10 border-y border-white/10">
          {stretchesOf(suggestion).map(({ number, name, seconds, bothSides, howTo }) => (
            <li key={number} className="grid grid-cols-[5rem_1fr_auto] items-center gap-x-4 gap-y-2 py-4">
              <StretchDrawing stretch={number} label={name} className="w-20" />
              <span className="font-semibold text-white">{name}</span>
              <span className="text-sm text-slate-400 whitespace-nowrap">
                {seconds} s{bothSides && ' de cada lado'}
              </span>
              <p className="col-span-3 text-sm leading-relaxed text-slate-300">{howTo}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="shrink-0 px-6 pt-4 pb-8 border-t border-white/10">
        <div className="mb-3 px-1">
          <div className="flex items-center justify-between">
            <label htmlFor="suggestion-rest" className="text-sm font-medium text-slate-400">Descanso entre alongamentos</label>
            <span className="text-base font-bold text-white">{restSeconds === 0 ? 'Sem descanso' : `${restSeconds} s`}</span>
          </div>
          <input
            id="suggestion-rest"
            type="range"
            min="0"
            max={MAX_REST_SECONDS}
            step="5"
            value={restSeconds}
            onChange={(e) => onChangeRest(Number(e.target.value))}
            className="w-full h-11 accent-primary"
          />
        </div>
        <div className="flex items-center justify-between mb-4 px-1">
          <span className="text-sm font-medium text-slate-400">Tempo total</span>
          <span className="text-base font-bold text-primary">{formatDuration(totalSeconds(stepsOf(suggestion, restSeconds)))}</span>
        </div>
        <button
          onClick={onUse}
          className="w-full bg-primary hover:bg-primary/90 text-background-dark font-black py-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all text-lg"
        >
          <Copy size={22} />
          <span>Usar esta sugestão</span>
        </button>
      </div>
    </motion.div>
  );
}

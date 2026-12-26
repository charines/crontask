import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Download, Plus, Sparkles } from 'lucide-react';
import ImportButton from '../components/ImportButton';
import PageLink from '../components/PageLink';
import SequenceCard from '../components/SequenceCard';

export default function LandingPage({ library, notices, onStart, onEdit, onDelete, onCreate, onNavigate, onImport, onExportAll }) {
  const hasSequences = library.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 min-h-0 flex flex-col bg-background-dark overflow-x-hidden overflow-y-auto no-scrollbar relative"
    >
      {/* Visual Background Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-[-5%] left-[-10%] w-48 h-48 bg-primary/5 rounded-full blur-2xl" />

      <div className="relative z-10">{notices}</div>

      <header className={`z-10 flex flex-col items-center text-center px-8 ${hasSequences ? 'pt-10 pb-8' : 'flex-1 justify-center'}`}>
        {!hasSequences && (
          <div className="mb-6 p-4 rounded-3xl bg-primary/10 border border-primary/20">
            <Clock size={48} className="text-primary" />
          </div>
        )}
        <h1 className={`${hasSequences ? 'text-4xl' : 'text-5xl'} font-black tracking-tighter text-white`}>
          Cron<span className="text-primary">Task</span>
        </h1>
        {!hasSequences && (
          <p className="mt-4 text-lg text-slate-400 max-w-[280px] leading-relaxed">
            Um cronômetro que conduz seu treino etapa por etapa.
          </p>
        )}
      </header>

      {hasSequences && (
        <section className="z-10 flex-1 px-4">
          <h2 className="px-2 mb-3 text-lg font-bold text-white">Minhas sequências</h2>
          <ul className="space-y-3">
            {library.map(({ id, name, steps }) => (
              <SequenceCard
                key={id}
                name={name}
                steps={steps}
                onStart={() => onStart(id)}
                onEdit={() => onEdit(id)}
                onDelete={() => onDelete(id)}
              />
            ))}
          </ul>
          <p className="mt-5 text-sm text-center text-slate-400">Suas sequências ficam só neste aparelho.</p>
          <button
            onClick={onExportAll}
            className="w-full min-h-11 flex items-center justify-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <Download size={18} />
            Salvar todas em arquivo
          </button>
        </section>
      )}

      <div className="w-full space-y-4 z-10 px-4 pt-8 pb-10">
        <PageLink
          to="/alongamento"
          onNavigate={onNavigate}
          className={`w-full font-black py-5 rounded-2xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all ${
            hasSequences ? 'bg-white/5 border border-white/10 text-white' : 'bg-primary text-background-dark'
          }`}
        >
          <Sparkles size={24} />
          <span className="text-lg uppercase tracking-wider">Sugestões</span>
        </PageLink>
        <button
          onClick={onCreate}
          className="w-full bg-white/5 border border-white/10 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all"
        >
          <Plus size={24} />
          <span className="text-lg uppercase tracking-wider">Criar a minha</span>
        </button>
        <ImportButton onImport={onImport} />
        <PageLink
          to="/sobre"
          onNavigate={onNavigate}
          className="flex min-h-11 items-center justify-center text-sm font-semibold text-slate-400 hover:text-white transition-colors"
        >
          Sobre o CronTask
        </PageLink>
      </div>
    </motion.div>
  );
}

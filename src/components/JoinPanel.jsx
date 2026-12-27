import React, { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { formatDuration, totalSeconds } from '../format';
import { joinSuggestions } from '../suggestions/suggestions';
import RestSlider from './RestSlider';

const BUTTON = 'min-h-12 px-6 rounded-xl bg-primary hover:bg-primary/90 text-background-dark font-black active:scale-95 transition-all';

// Rodapé da lista de sugestões: a barra com as escolhidas e, ao tocar em Juntar, o painel.
export default function JoinPanel({ chosen, restSeconds, onChangeRest, library, onCreate, onAddTo }) {
  const [isOpen, setIsOpen] = useState(false);
  const panel = useRef(null);
  const opener = useRef(null);
  const wasOpen = useRef(false);

  // Quem usa teclado ou leitor de tela segue para o painel e volta ao botão.
  useEffect(() => {
    if (isOpen) panel.current.focus();
    else if (wasOpen.current) opener.current.focus();
    wasOpen.current = isOpen;
  }, [isOpen]);

  const { steps, repeated } = joinSuggestions(chosen, restSeconds);
  const total = formatDuration(totalSeconds(steps));

  if (!isOpen) {
    return (
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 pt-3 pb-6 border-t border-white/10">
        <p role="status" className="font-semibold text-white">
          {chosen.length} {chosen.length === 1 ? 'escolhida' : 'escolhidas'}, {total}
        </p>
        <button ref={opener} onClick={() => setIsOpen(true)} className={BUTTON}>Juntar</button>
      </div>
    );
  }

  return (
    <section
      ref={panel}
      tabIndex={-1}
      aria-labelledby="join-title"
      onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)}
      className="shrink-0 max-h-[85%] overflow-y-auto px-4 pt-2 pb-4 border-t border-white/10 outline-none"
    >
      <div className="flex items-center justify-between">
        <h2 id="join-title" className="text-lg font-bold text-white">Juntar sugestões</h2>
        <button onClick={() => setIsOpen(false)} aria-label="Fechar" className="size-11 -mr-2 flex items-center justify-center text-slate-400 hover:text-white">
          <X size={22} />
        </button>
      </div>
      <p className="mb-2 px-1 text-sm font-semibold text-slate-300">{chosen.map(({ name }) => name).join(', ')}</p>
      <RestSlider seconds={restSeconds} onChange={onChangeRest} />
      <div className="flex items-center justify-between px-1">
        <span className="text-sm font-medium text-slate-400">Tempo total</span>
        <span className="text-base font-bold text-primary">{total}</span>
      </div>
      {repeated > 0 && <p className="mt-1 px-1 text-sm text-slate-300">{describeRepeated(repeated)}</p>}
      <button onClick={onCreate} className={`mt-3 w-full flex items-center justify-center gap-2 ${BUTTON}`}>
        <Plus size={22} />
        Criar uma nova
      </button>
      {library.length > 0 && <AddToMine chosen={chosen} restSeconds={restSeconds} library={library} onAddTo={onAddTo} />}
    </section>
  );
}

function AddToMine({ chosen, restSeconds, library, onAddTo }) {
  const [targetId, setTargetId] = useState(library[0].id);
  const target = library.find(sequence => sequence.id === targetId);
  const { added, repeated } = joinSuggestions(chosen, restSeconds, target.steps);

  return (
    <div className="mt-3 pt-3 border-t border-white/10">
      <label htmlFor="join-target" className="px-1 text-sm font-medium text-slate-400">Adicionar a uma minha</label>
      <div className="mt-1 flex gap-2">
        <select
          id="join-target"
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
          className="flex-1 min-w-0 h-12 px-3 rounded-xl border border-white/20 bg-background-dark text-base text-white"
        >
          {library.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
        <button
          onClick={() => onAddTo(targetId)}
          disabled={added === 0}
          className="min-h-12 px-4 rounded-xl border border-primary/40 bg-primary/10 font-bold text-primary active:scale-95 transition-all disabled:opacity-50"
        >
          Adicionar
        </button>
      </div>
      <p role="status" className="mt-2 px-1 text-sm text-slate-300">{describeAddition(added, repeated)}</p>
    </div>
  );
}

function describeAddition(added, repeated) {
  if (added === 0) return 'Tudo o que você escolheu já está nesta sequência.';
  const entering = added === 1 ? 'Entra 1 alongamento.' : `Entram ${added} alongamentos.`;
  return repeated > 0 ? `${entering} ${describeRepeated(repeated)}` : entering;
}

function describeRepeated(count) {
  return count === 1 ? '1 repetido fica de fora.' : `${count} repetidos ficam de fora.`;
}

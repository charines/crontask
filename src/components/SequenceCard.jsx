import React from 'react';
import { Pencil, Play, Trash2 } from 'lucide-react';
import { formatDuration, formatStepCount, totalSeconds } from '../format';

export default function SequenceCard({ name, steps, onStart, onEdit, onDelete }) {
  return (
    <li className="flex items-center gap-1 p-2 rounded-2xl border border-white/10 bg-white/5">
      <button
        onClick={onStart}
        aria-label={`Iniciar ${name}`}
        className="size-12 shrink-0 rounded-xl bg-primary text-background-dark flex items-center justify-center active:scale-95 transition-all"
      >
        <Play size={22} fill="currentColor" />
      </button>
      <div className="flex-1 min-w-0 px-2 text-left">
        <h3 className="font-bold text-white truncate">{name}</h3>
        <p className="text-sm text-slate-400">{formatStepCount(steps.length)}, {formatDuration(totalSeconds(steps))}</p>
      </div>
      <button
        onClick={onEdit}
        aria-label={`Editar ${name}`}
        className="size-11 shrink-0 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"
      >
        <Pencil size={18} />
      </button>
      <button
        onClick={onDelete}
        aria-label={`Apagar ${name}`}
        className="size-11 shrink-0 rounded-full flex items-center justify-center text-slate-400 hover:text-danger transition-colors"
      >
        <Trash2 size={18} />
      </button>
    </li>
  );
}

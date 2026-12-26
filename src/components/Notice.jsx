import React from 'react';
import { TriangleAlert, X } from 'lucide-react';

export default function Notice({ title, lines, onClose }) {
  return (
    <div role="alert" className="mx-4 mt-4 p-4 rounded-lg border border-amber-500/30 bg-amber-500/10 flex gap-3 shrink-0">
      <TriangleAlert size={20} className="text-amber-500 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-amber-500">{title}</p>
        <ul className="mt-1 text-sm text-slate-300 space-y-0.5">
          {lines.map(line => <li key={line}>{line}</li>)}
        </ul>
      </div>
      <button
        onClick={onClose}
        aria-label="Fechar aviso"
        className="p-1 -m-1 self-start text-slate-400 hover:text-white transition-colors"
      >
        <X size={18} />
      </button>
    </div>
  );
}

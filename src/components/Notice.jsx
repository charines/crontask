import React from 'react';
import { TriangleAlert, X } from 'lucide-react';

// Sem `onClose`, o aviso fica até a situação mudar.
export default function Notice({ title, lines, action, closeLabel = 'Fechar aviso', onClose }) {
  return (
    <div role="alert" className="mx-4 mt-4 p-4 rounded-lg border border-amber-500/30 bg-amber-500/10 flex gap-3 shrink-0">
      <TriangleAlert size={20} className="text-amber-500 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-amber-500">{title}</p>
        <ul className="mt-1 text-sm text-slate-300 space-y-0.5">
          {lines.map(line => <li key={line}>{line}</li>)}
        </ul>
        {action && (
          <div className="mt-3 flex gap-5 text-sm font-bold">
            <button onClick={action.onClick} className="text-primary hover:underline">{action.label}</button>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">{closeLabel}</button>
          </div>
        )}
      </div>
      {!action && onClose && (
        <button
          onClick={onClose}
          aria-label={closeLabel}
          className="p-1 -m-1 self-start text-slate-400 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}

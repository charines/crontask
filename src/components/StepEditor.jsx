import React, { useState } from 'react';
import { MAX_NAME_LENGTH } from '../sequence/sequence';

const FIELD = 'h-11 px-3 rounded-lg border border-primary/20 bg-background-dark text-white outline-none focus:border-primary';

export default function StepEditor({ step, onSave, onCancel }) {
  const [name, setName] = useState(step.name);
  const [duration, setDuration] = useState(String(step.durationSeconds));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ name, duration });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex-1 min-w-0 space-y-3">
      <div className="flex gap-2">
        <input
          aria-label="Nome da etapa"
          autoFocus
          maxLength={MAX_NAME_LENGTH + 12}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`flex-1 min-w-0 ${FIELD}`}
        />
        <input
          aria-label="Segundos da etapa"
          type="number"
          min="1"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          className={`w-20 ${FIELD}`}
        />
      </div>
      <div className="flex gap-2 text-sm font-bold">
        <button type="submit" className="flex-1 h-11 rounded-lg bg-primary text-background-dark">Salvar etapa</button>
        <button type="button" onClick={onCancel} className="flex-1 h-11 rounded-lg border border-white/10 text-slate-300">Cancelar</button>
      </div>
    </form>
  );
}

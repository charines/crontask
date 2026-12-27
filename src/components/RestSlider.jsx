import React, { useId } from 'react';
import { MAX_REST_SECONDS } from '../suggestions/suggestions';

export default function RestSlider({ seconds, onChange }) {
  const id = useId();
  return (
    <div className="mb-3 px-1">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-slate-400">Descanso entre alongamentos</label>
        <span className="text-base font-bold text-white">{seconds === 0 ? 'Sem descanso' : `${seconds} s`}</span>
      </div>
      <input
        id={id}
        type="range"
        min="0"
        max={MAX_REST_SECONDS}
        step="5"
        value={seconds}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-11 accent-primary"
      />
    </div>
  );
}

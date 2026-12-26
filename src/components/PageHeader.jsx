import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function PageHeader({ title, backLabel, onBack }) {
  return (
    <div className="flex items-center p-4 border-b border-white/10 shrink-0">
      <button onClick={onBack} aria-label={backLabel} className="p-2 -ml-2 rounded-full hover:bg-primary/10 transition-colors">
        <ArrowLeft size={24} />
      </button>
      <h1 className="text-lg font-bold ml-2">{title}</h1>
    </div>
  );
}

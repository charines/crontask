import React from 'react';
import { motion } from 'framer-motion';
import StretchDrawing from './StretchDrawing';

export default function DrawnStep({ drawing, isNext, time, progress }) {
  const { stretch, name, side, isMirrored } = drawing;
  return (
    <main className="flex-1 min-h-0 flex flex-col items-center px-6 z-10 w-full text-center">
      <StretchDrawing
        stretch={stretch}
        label={side ? `${name}, ${side.toLowerCase()}` : name}
        isMirrored={isMirrored}
        className="w-full flex-1 min-h-0"
      />

      <h4 className={`mt-4 short:mt-2 text-xs font-black tracking-[0.2em] uppercase ${isNext ? 'text-amber-500' : 'text-primary'}`}>
        {isNext ? 'A seguir' : 'Atividade atual'}
      </h4>
      <h1 className="text-white text-3xl short:text-2xl font-extrabold leading-tight tracking-tight break-words">{name}</h1>
      {side && <p className="text-lg text-slate-300">{side}</p>}

      <p role="timer" className={`mt-4 short:mt-2 text-[90px] short:text-[72px] font-black leading-none tabular-nums ${isNext ? 'text-amber-500' : 'text-white'}`}>
        {time}
      </p>
      <div className="mt-4 short:mt-3 mb-2 h-1.5 w-full shrink-0 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${isNext ? 'bg-amber-500' : 'bg-primary'}`}
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ ease: 'linear', duration: 1 }}
        />
      </div>
    </main>
  );
}

import React from 'react';
import { POSES } from '../drawings/poses';

const TONES = {
  body: 'stroke-[#e6efe9]',
  far: 'stroke-[#8fa79a]',
  stretched: 'stroke-primary',
  prop: 'stroke-[#3c5a4b]',
  // Da cor do fundo: separa um braço ou perna do que está atrás.
  outline: 'stroke-background-dark'
};

export default function StretchDrawing({ stretch, label, isMirrored = false, className }) {
  return (
    <svg viewBox="0 0 200 160" role="img" aria-label={`Desenho: ${label}`} className={className}>
      <g transform={isMirrored ? 'translate(200 0) scale(-1 1)' : undefined} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {POSES.get(stretch).map((part, index) => <Part key={index} {...part} />)}
      </g>
    </svg>
  );
}

function Part({ kind, ...part }) {
  switch (kind) {
    case 'limb':
      return <polyline points={part.points} strokeWidth={part.width} className={TONES[part.tone]} />;
    case 'head':
      return <circle cx={part.x} cy={part.y} r={part.radius} className="fill-[#e6efe9]" />;
    case 'arrow':
      return (
        <g strokeWidth="4" className={TONES.stretched}>
          <path d={part.path} />
          <path d="M-7 -6L0 0L-7 6" transform={`translate(${part.x} ${part.y}) rotate(${part.angle})`} />
        </g>
      );
    case 'mat':
      return <rect x="10" y="6" width="182" height="148" rx="14" className="fill-[#183026]" />;
  }
}

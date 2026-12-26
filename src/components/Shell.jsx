import React from 'react';

export default function Shell({ children, ...props }) {
  return (
    <div {...props} className="bg-[#0a0f0d] h-dvh text-white font-display flex flex-col items-center selection:bg-primary selection:text-background-dark">
      <div className="w-full max-w-md bg-background-dark shadow-2xl relative h-full flex flex-col border-x border-white/5 mx-auto overflow-hidden">
        {children}
      </div>
    </div>
  );
}

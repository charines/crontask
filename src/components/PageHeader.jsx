import React from 'react';
import { ArrowLeft } from 'lucide-react';
import PageLink from './PageLink';

// `titleAs="p"` quando o título principal da página está no conteúdo.
export default function PageHeader({ title, titleAs: Title = 'h1', backTo, backLabel, onBack }) {
  return (
    <div className="flex items-center p-4 border-b border-white/10 shrink-0">
      <PageLink to={backTo} onNavigate={onBack} aria-label={backLabel} className="p-2 -ml-2 rounded-full hover:bg-primary/10 transition-colors">
        <ArrowLeft size={24} />
      </PageLink>
      <Title className="text-lg font-bold ml-2">{title}</Title>
    </div>
  );
}

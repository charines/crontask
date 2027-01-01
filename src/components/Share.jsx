import React, { useState } from 'react';
import { Copy, MessageCircle, QrCode } from 'lucide-react';
import { inviteTo } from '../site/share';

const ACTION = 'flex w-full min-h-11 items-center justify-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors';
const TITLE = 'Mais formas de compartilhar';

// Fica no corpo da página, sem janela por cima do treino.
export default function Share({ suggestion }) {
  const [isOpen, setIsOpen] = useState(false);
  const { url, whatsappUrl } = inviteTo(suggestion);

  return (
    <div className="w-full">
      <a href={whatsappUrl} target="_blank" rel="noreferrer" className={ACTION}>
        <MessageCircle size={18} />
        Compartilhar no WhatsApp
      </a>
      <button onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} className={ACTION}>
        <QrCode size={18} />
        {TITLE}
      </button>
      {isOpen && <SharePanel url={url} />}
    </div>
  );
}

function SharePanel({ url }) {
  const [copyResult, setCopyResult] = useState('');

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopyResult('Link copiado.');
    } catch {
      setCopyResult('Não deu para copiar. Selecione o endereço acima.');
    }
  };

  return (
    <section aria-label={TITLE} className="mt-2 p-4 rounded-2xl border border-white/10 bg-white/5 text-center">
      <img src="/compartilhar/qr.svg" alt="QR code que abre o CronTask" width="176" height="176" className="mx-auto rounded-xl" />
      <p className="mt-2 text-sm text-slate-300">Aponte a câmera de outro celular para abrir o CronTask.</p>
      <p className="mt-4 text-sm text-white break-all select-all">{url}</p>
      <button onClick={copyLink} className={ACTION}>
        <Copy size={18} />
        Copiar link
      </button>
      <p role="status" className="text-sm text-slate-300">{copyResult}</p>
    </section>
  );
}

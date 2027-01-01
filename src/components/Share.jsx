import React, { useEffect, useState } from 'react';
import { Copy, Download, MessageCircle, QrCode, Share2 } from 'lucide-react';
import { inviteTo } from '../site/share';

const ACTION = 'flex w-full min-h-11 items-center justify-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors';
const IMAGE = { path: '/compartilhar/convite.png', name: 'crontask.png' };
const TITLE = 'Mais formas de compartilhar';

// Fica no corpo da página, sem janela por cima da sessão.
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
  const [result, setResult] = useState('');
  const shareableImage = useShareableImage();

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setResult('Link copiado.');
    } catch {
      setResult('Não deu para copiar. Selecione o endereço acima.');
    }
  };

  const shareImage = async () => {
    try {
      await navigator.share({ files: [shareableImage] });
      setResult('');
    } catch (error) {
      // AbortError: a pessoa desistiu no menu.
      if (error.name !== 'AbortError') setResult('Não deu para abrir os outros apps. Baixe a imagem.');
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
      {shareableImage && (
        <button onClick={shareImage} className={ACTION}>
          <Share2 size={18} />
          Instagram e outros apps
        </button>
      )}
      <a href={IMAGE.path} download={IMAGE.name} className={ACTION}>
        <Download size={18} />
        Baixar imagem
      </a>
      <p role="status" className="text-sm text-slate-300">{result}</p>
    </section>
  );
}

// A imagem do convite, se o aparelho puder enviá-la a outros apps. Vem antes do toque:
// o iPhone só abre o menu logo depois dele, sem esperar a imagem chegar.
function useShareableImage() {
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (!navigator.canShare) return;
    let isGone = false;
    const load = async () => {
      try {
        const response = await fetch(IMAGE.path);
        if (!response.ok) return;
        const file = new File([await response.blob()], IMAGE.name, { type: 'image/png' });
        if (!isGone && navigator.canShare({ files: [file] })) setImage(file);
      } catch {
        // Sem a imagem, resta baixar.
      }
    };
    load();
    return () => { isGone = true; };
  }, []);

  return image;
}

import React from 'react';
import { Upload } from 'lucide-react';

export default function ImportButton({ onImport }) {
  const handleChange = async (e) => {
    const input = e.target;
    const [file] = input.files;
    if (!file) return;

    onImport(await file.text(), file.name);
    // Sem isto, escolher de novo o mesmo arquivo, já corrigido, não faria nada.
    input.value = '';
  };

  return (
    <label className="min-h-11 flex items-center justify-center gap-2 text-sm font-semibold text-slate-300 hover:text-white cursor-pointer transition-colors">
      <Upload size={18} />
      Importar de um arquivo
      <input type="file" accept=".json" onChange={handleChange} className="sr-only" />
    </label>
  );
}

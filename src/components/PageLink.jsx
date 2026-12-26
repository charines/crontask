import React from 'react';

// Link de verdade, que o Google segue, mas que navega sem recarregar o app.
export default function PageLink({ to, onNavigate, children, ...props }) {
  const handleClick = (e) => {
    // Abrir em outra aba continua com o navegador.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(to);
  };

  return <a href={to} onClick={handleClick} {...props}>{children}</a>;
}

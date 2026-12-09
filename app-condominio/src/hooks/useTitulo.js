import { useEffect, useRef } from 'react';

// Acessibilidade numa SPA: ao mudar de página, o browser não muda o título nem
// avisa o leitor de ecrã. Este hook muda o document.title e põe o foco no h1.
// Uso: const titulo = useTitulo('Assembleias');  <h1 ref={titulo} tabIndex={-1}>…</h1>
export function useTitulo(texto) {
  const ref = useRef(null);

  useEffect(() => {
    document.title = texto + ' · CondoGest';
    ref.current?.focus();
  }, [texto]);

  return ref;
}

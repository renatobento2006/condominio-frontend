import { useEffect, useState } from 'react';
import { pedido } from '../api.js';

// Hook próprio: pede dados à API e devolve os 4 estados (a carregar, erro, vazio/sucesso).
// Uso: const { dados, erro, aCarregar, recarregar } = useDados('/assemblies');
export function useDados(caminho) {
  const [tentativa, setTentativa] = useState(0);
  // O resultado guarda a "chave" do pedido a que pertence (caminho + tentativa).
  // Assim, quando o caminho muda (outra assembleia) ou se carrega em "Tentar novamente",
  // os dados antigos deixam de contar e volta a aparecer "A carregar…".
  const [resultado, setResultado] = useState({ chave: null, dados: null, erro: null });
  const chave = caminho + '#' + tentativa;

  useEffect(() => {
    const controlador = new AbortController();

    pedido(caminho, { sinal: controlador.signal })
      .then((dados) => setResultado({ chave, dados, erro: null }))
      .catch((erro) => {
        // AbortError = fomos nós que cancelámos (mudou o caminho ou saiu da página)
        if (erro.name !== 'AbortError') setResultado({ chave, dados: null, erro });
      });

    // Limpeza: cancela o pedido antigo (evita condições de corrida)
    return () => controlador.abort();
  }, [caminho, chave]);

  const atual = resultado.chave === chave;

  return {
    dados: atual ? resultado.dados : null,
    erro: atual ? resultado.erro : null,
    aCarregar: !atual,
    recarregar: () => setTentativa((t) => t + 1),
  };
}

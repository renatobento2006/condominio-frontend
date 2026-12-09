import { useEffect, useState } from 'react';
import { pedido } from '../api.js';

// Hook próprio: pede dados à API e devolve os 4 estados (a carregar, erro, vazio/sucesso).
// Uso: const { dados, erro, aCarregar, recarregar } = useDados('/assemblies');
export function useDados(caminho) {
  const [tentativa, setTentativa] = useState(0);
  // O resultado guarda a "chave" do pedido a que pertence (caminho + tentativa).
  // Quando o caminho muda (outra assembleia), os dados antigos deixam de contar
  // e volta a aparecer "A carregar…". Ao recarregar o MESMO caminho (ex.: depois
  // de votar), os dados antigos continuam visíveis até chegarem os novos.
  const [resultado, setResultado] = useState({
    chave: null,
    caminho: null,
    dados: null,
    erro: null,
  });
  const chave = caminho + '#' + tentativa;

  useEffect(() => {
    const controlador = new AbortController();

    pedido(caminho, { sinal: controlador.signal })
      .then((dados) => setResultado({ chave, caminho, dados, erro: null }))
      .catch((erro) => {
        // AbortError = fomos nós que cancelámos (mudou o caminho ou saiu da página)
        if (erro.name !== 'AbortError') setResultado({ chave, caminho, dados: null, erro });
      });

    // Limpeza: cancela o pedido antigo (evita condições de corrida)
    return () => controlador.abort();
  }, [caminho, chave]);

  const atual = resultado.chave === chave;

  return {
    dados: resultado.caminho === caminho ? resultado.dados : null,
    erro: atual ? resultado.erro : null,
    aCarregar: !atual,
    recarregar: () => setTentativa((t) => t + 1),
  };
}

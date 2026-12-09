import { textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import CartaoAssembleia from '../componentes/CartaoAssembleia.jsx';
import MensagemEstado from '../componentes/MensagemEstado.jsx';

// Listagem: GET /assemblies
export default function Assembleias() {
  const titulo = useTitulo('Assembleias');
  const { dados, erro, aCarregar, recarregar } = useDados('/assemblies');
  const assembleias = dados?.data ?? []; // os Resources do Laravel embrulham a lista em "data"

  return (
    <section aria-labelledby="titulo-assembleias" aria-busy={aCarregar}>
      <h1 id="titulo-assembleias" ref={titulo} tabIndex={-1}>
        Assembleias
      </h1>

      {/* Os 4 estados: a carregar, erro, vazio e sucesso */}
      {aCarregar && <MensagemEstado tipo="a-carregar" texto="A carregar assembleias…" />}

      {erro && (
        <MensagemEstado
          tipo="erro"
          texto={'Não foi possível carregar as assembleias. ' + textoDoErro(erro)}
          aoTentarNovamente={recarregar}
        />
      )}

      {dados && assembleias.length === 0 && (
        <MensagemEstado tipo="vazio" texto="Ainda não há assembleias marcadas." />
      )}

      {assembleias.length > 0 && (
        <>
          <p aria-live="polite">
            {assembleias.length} {assembleias.length === 1 ? 'assembleia' : 'assembleias'}
          </p>
          <ul className="lista-cartoes">
            {assembleias.map((assembleia) => (
              // key: identifica cada item entre renderizações (id vindo da API)
              <li key={assembleia.id}>
                <CartaoAssembleia assembleia={assembleia} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

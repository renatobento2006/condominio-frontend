import { Link } from 'react-router';
import { textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { useSessao } from '../sessao/useSessao.js';
import CartaoAssembleia from '../componentes/CartaoAssembleia.jsx';
import MensagemEstado from '../componentes/MensagemEstado.jsx';

// Ordenar por data: as abertas da mais próxima para a mais distante,
// as encerradas da mais recente para a mais antiga.
const porData = (a, b) => a.date.localeCompare(b.date);

// Listagem: GET /assemblies
export default function Assembleias() {
  const titulo = useTitulo('Assembleias');
  const { eAdmin } = useSessao();
  const { dados, erro, aCarregar, recarregar } = useDados('/assemblies');
  const assembleias = dados?.data ?? []; // os Resources do Laravel embrulham a lista em "data"

  // Valores derivados: calculados em cada renderização a partir dos dados (não vão para o estado)
  const abertas = assembleias.filter((a) => a.status === 'open').sort(porData);
  const encerradas = assembleias.filter((a) => a.status !== 'open').sort((a, b) => porData(b, a));

  return (
    <section className="pagina" aria-labelledby="titulo-assembleias" aria-busy={aCarregar}>
      <header className="pagina__cabecalho">
        <h1 id="titulo-assembleias" ref={titulo} tabIndex={-1}>
          Assembleias
        </h1>
        {assembleias.length > 0 && (
          <p className="pagina__resumo" aria-live="polite">
            {abertas.length === 1 ? '1 aberta' : abertas.length + ' abertas'} e{' '}
            {encerradas.length === 1 ? '1 encerrada' : encerradas.length + ' encerradas'}
          </p>
        )}
        {/* Só o administrador convoca assembleias (a API devolve 403 aos outros) */}
        {eAdmin && (
          <Link to="/assembleias/nova" className="botao botao--principal pagina__acao">
            Nova assembleia
          </Link>
        )}
      </header>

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

      {abertas.length > 0 && (
        <GrupoAssembleias id="abertas" titulo="Abertas" assembleias={abertas} />
      )}
      {encerradas.length > 0 && (
        <GrupoAssembleias id="encerradas" titulo="Encerradas" assembleias={encerradas} />
      )}
    </section>
  );
}

// Um grupo da lista (abertas ou encerradas), com o seu título h2
function GrupoAssembleias({ id, titulo, assembleias }) {
  return (
    <section className="grupo" aria-labelledby={'titulo-' + id}>
      <h2 id={'titulo-' + id} className="grupo__titulo">
        {titulo}
      </h2>
      <ul className="lista-cartoes">
        {assembleias.map((assembleia) => (
          // key: identifica cada item entre renderizações (id vindo da API)
          <li key={assembleia.id}>
            <CartaoAssembleia assembleia={assembleia} />
          </li>
        ))}
      </ul>
    </section>
  );
}

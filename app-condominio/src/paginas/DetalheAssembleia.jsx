import { Link, useParams } from 'react-router';
import { textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import EtiquetaEstado from '../componentes/EtiquetaEstado.jsx';
import MensagemEstado from '../componentes/MensagemEstado.jsx';
import { formatarData } from '../utils/formatarData.js';

// Detalhe: GET /assemblies/{id}
export default function DetalheAssembleia() {
  const { id } = useParams(); // o ":id" do endereço /assembleias/:id (é texto)
  const { dados, erro, aCarregar, recarregar } = useDados('/assemblies/' + id);
  const assembleia = dados?.data;
  const titulo = useTitulo(assembleia ? assembleia.title : 'Assembleia');

  return (
    <article className="pagina" aria-labelledby="titulo-detalhe" aria-busy={aCarregar}>
      <p className="voltar">
        <Link to="/assembleias">Todas as assembleias</Link>
      </p>

      <header className="pagina__cabecalho">
        {assembleia && <EtiquetaEstado estado={assembleia.status} />}
        <h1 id="titulo-detalhe" ref={titulo} tabIndex={-1}>
          {assembleia ? assembleia.title : 'Assembleia'}
        </h1>
        {assembleia && (
          <p className="pagina__resumo">
            <time dateTime={assembleia.date}>{formatarData(assembleia.date)}</time>
          </p>
        )}
      </header>

      {aCarregar && <MensagemEstado tipo="a-carregar" texto="A carregar a assembleia…" />}

      {erro &&
        (erro.status === 404 ? (
          <MensagemEstado tipo="erro" texto="Esta assembleia não existe." />
        ) : (
          <MensagemEstado tipo="erro" texto={textoDoErro(erro)} aoTentarNovamente={recarregar} />
        ))}

      {assembleia && (
        <div className="detalhe">
          <section className="painel detalhe__ordem" aria-labelledby="titulo-ordem">
            <h2 id="titulo-ordem">Ordem de trabalhos</h2>
            <p className="ordem-trabalhos">{assembleia.description}</p>
          </section>

          <aside className="painel detalhe__votacao" aria-labelledby="titulo-votacao">
            <h2 id="titulo-votacao">Votação</h2>
            <p className="contagem">
              <strong className="contagem__numero">{assembleia.votes_count}</strong>{' '}
              {assembleia.votes_count === 1 ? 'voto registado' : 'votos registados'}
            </p>
            <p className="detalhe__nota">
              {assembleia.status === 'open'
                ? 'A votação está aberta: cada fração pode votar uma vez.'
                : 'A votação terminou com o encerramento da assembleia.'}
            </p>
          </aside>
        </div>
      )}
    </article>
  );
}

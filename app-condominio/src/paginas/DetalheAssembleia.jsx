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
    <article aria-labelledby="titulo-detalhe" aria-busy={aCarregar}>
      <p>
        <Link to="/assembleias">← Voltar às assembleias</Link>
      </p>

      <h1 id="titulo-detalhe" ref={titulo} tabIndex={-1}>
        {assembleia ? assembleia.title : 'Assembleia'}
      </h1>

      {aCarregar && <MensagemEstado tipo="a-carregar" texto="A carregar a assembleia…" />}

      {erro &&
        (erro.status === 404 ? (
          <MensagemEstado tipo="erro" texto="Esta assembleia não existe." />
        ) : (
          <MensagemEstado tipo="erro" texto={textoDoErro(erro)} aoTentarNovamente={recarregar} />
        ))}

      {assembleia && (
        <>
          <p className="cartao__meta">
            <time dateTime={assembleia.date}>{formatarData(assembleia.date)}</time>
            <EtiquetaEstado estado={assembleia.status} />
          </p>

          <h2>Ordem de trabalhos</h2>
          <p className="ordem-trabalhos">{assembleia.description}</p>

          <p>
            Votos registados: <strong>{assembleia.votes_count}</strong>
          </p>
        </>
      )}
    </article>
  );
}

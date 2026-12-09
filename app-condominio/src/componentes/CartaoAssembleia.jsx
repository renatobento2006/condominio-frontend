import { Link } from 'react-router';
import EtiquetaEstado from './EtiquetaEstado.jsx';
import { partesDaData } from '../utils/formatarData.js';

// Componente reutilizável: uma assembleia na listagem.
// À esquerda, a data como uma folha do quadro de avisos do prédio.
export default function CartaoAssembleia({ assembleia }) {
  const data = partesDaData(assembleia.date);
  const votos = assembleia.votes_count;

  return (
    <article className="cartao">
      <time className="cartao__data" dateTime={assembleia.date}>
        <span className="cartao__dia">{data.dia}</span>
        <span className="cartao__mes">{data.mes}</span>
        <span className="cartao__ano">{data.ano}</span>
      </time>

      <div className="cartao__corpo">
        <h3 className="cartao__titulo">
          {/* O link ocupa o título: um só Tab por cartão. No CSS, o clique
              estende-se ao cartão inteiro (::after), sem um segundo link. */}
          <Link to={'/assembleias/' + assembleia.id}>{assembleia.title}</Link>
        </h3>
        <p className="cartao__meta">
          Às {data.hora}, {votos} {votos === 1 ? 'voto registado' : 'votos registados'}
        </p>
      </div>

      <EtiquetaEstado estado={assembleia.status} />
    </article>
  );
}

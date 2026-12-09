import { Link } from 'react-router';
import EtiquetaEstado from './EtiquetaEstado.jsx';
import { formatarData } from '../utils/formatarData.js';

// Componente reutilizável: cartão de uma assembleia na listagem
export default function CartaoAssembleia({ assembleia }) {
  return (
    <article className="cartao">
      <h2 className="cartao__titulo">
        {/* O link ocupa o título: um só Tab por cartão, com texto que diz para onde vai */}
        <Link to={'/assembleias/' + assembleia.id}>{assembleia.title}</Link>
      </h2>
      <p className="cartao__meta">
        <time dateTime={assembleia.date}>{formatarData(assembleia.date)}</time>
        <EtiquetaEstado estado={assembleia.status} />
      </p>
      <p className="cartao__meta">Votos registados: {assembleia.votes_count}</p>
    </article>
  );
}

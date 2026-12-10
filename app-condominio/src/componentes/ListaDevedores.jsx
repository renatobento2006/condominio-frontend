import { Link } from 'react-router';
import { formatarEuros } from '../utils/formatarMoeda.js';
import Icone from './Icone.jsx';

// Painel do administrador: as frações com quotas por pagar, da maior dívida para a menor.
// A barra de cada linha é proporcional à maior dívida; o valor está sempre em texto ao lado.
export default function ListaDevedores({ fracoes }) {
  const comDivida = fracoes
    .filter((f) => Number(f.pending_debt) > 0)
    .sort((a, b) => Number(b.pending_debt) - Number(a.pending_debt));
  const maior = Number(comDivida[0]?.pending_debt ?? 0);

  return (
    <section className="painel devedores" aria-labelledby="titulo-devedores">
      <h2 id="titulo-devedores">
        <Icone nome="quotas" />
        Quotas por cobrar
      </h2>

      {comDivida.length === 0 ? (
        <p className="detalhe__nota">Todas as frações têm as quotas em dia.</p>
      ) : (
        // <ol>: a ordem conta (da maior para a menor dívida)
        <ol className="devedores__lista">
          {comDivida.map((fracao) => (
            <li key={fracao.id} className="devedores__linha">
              <Link to={'/fracoes/' + fracao.id} className="devedores__fracao">
                {fracao.door_number}
              </Link>
              <span className="devedores__dono">{fracao.owner?.name ?? 'Sem proprietário'}</span>
              <span className="devedores__valor">{formatarEuros(fracao.pending_debt)}</span>
              <span className="devedores__barra" aria-hidden="true">
                <span style={{ width: (Number(fracao.pending_debt) / maior) * 100 + '%' }} />
              </span>
            </li>
          ))}
        </ol>
      )}

      <p className="devedores__rodape">
        <Link to="/fracoes">Ver todas as frações</Link>
      </p>
    </section>
  );
}

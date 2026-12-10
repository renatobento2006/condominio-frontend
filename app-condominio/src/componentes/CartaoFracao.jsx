import { Link } from 'react-router';
import { formatarEuros } from '../utils/formatarMoeda.js';

// Componente reutilizável: uma fração na listagem.
// À esquerda, a placa da porta (como as de latão à entrada do prédio).
// O administrador vê também o nome do proprietário (mostrarProprietario).
export default function CartaoFracao({ fracao, mostrarProprietario }) {
  const divida = Number(fracao.pending_debt);

  return (
    <article className="cartao cartao--fracao">
      <span className="cartao__placa">{fracao.door_number}</span>

      <div className="cartao__corpo">
        <h3 className="cartao__titulo">
          {/* Um só link por cartão; o ::after do CSS estende o clique ao cartão inteiro */}
          <Link to={'/fracoes/' + fracao.id}>Fração {fracao.door_number}</Link>
        </h3>
        <p className="cartao__meta">
          {fracao.floor}.º piso
          {mostrarProprietario && ', ' + (fracao.owner ? fracao.owner.name : 'sem proprietário')}
        </p>
      </div>

      {/* O texto diz o estado; a cor só reforça */}
      {divida > 0 ? (
        <span className="etiqueta etiqueta--pendente">Em dívida: {formatarEuros(divida)}</span>
      ) : (
        <span className="etiqueta etiqueta--paga">Quotas em dia</span>
      )}
    </article>
  );
}

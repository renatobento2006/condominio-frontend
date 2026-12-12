import EtiquetaEstado from './EtiquetaEstado.jsx';
import { formatarDia } from '../utils/formatarData.js';

// O passo seguinte de cada estado: aberta → em resolução → resolvida (e reabrir, se voltar a avariar)
const PASSO_SEGUINTE = {
  open: { estado: 'in_progress', texto: 'Começar a tratar' },
  in_progress: { estado: 'resolved', texto: 'Marcar como resolvida' },
  resolved: { estado: 'open', texto: 'Reabrir' },
};

// Componente reutilizável: uma ocorrência na listagem.
//   aoMudarEstado → só o administrador a recebe; sem ela, o cartão não tem botão
export default function CartaoOcorrencia({ ocorrencia, aoMudarEstado, aEnviar }) {
  const passo = PASSO_SEGUINTE[ocorrencia.status];

  return (
    <article className="cartao cartao--fracao cartao--ocorrencia">
      <span className="cartao__placa">{ocorrencia.door_number}</span>

      <div className="cartao__corpo">
        <h3 className="cartao__titulo">{ocorrencia.title}</h3>
        <p className="cartao__meta">Registada a {formatarDia(ocorrencia.created_at)}</p>
        <p className="cartao__descricao">{ocorrencia.description}</p>
        {aoMudarEstado && (
          <button
            type="button"
            className="botao botao--pequeno"
            onClick={() => aoMudarEstado(ocorrencia, passo.estado)}
            aria-disabled={aEnviar}
          >
            {passo.texto}
            {/* Num leitor de ecrã, "Reabrir" sozinho não dizia qual das ocorrências */}
            <span className="sr-only">: {ocorrencia.title}</span>
          </button>
        )}
      </div>

      <EtiquetaEstado estado={ocorrencia.status} />
    </article>
  );
}

import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { useSessao } from '../sessao/useSessao.js';
import CartaoFracao from '../componentes/CartaoFracao.jsx';
import MensagemEstado from '../componentes/MensagemEstado.jsx';
import { formatarEuros } from '../utils/formatarMoeda.js';

// Listagem: GET /apartments
// A mesma rota serve os dois papéis: a API devolve todas as frações ao administrador
// e só as suas ao proprietário. O React não filtra por utilizador (quem decide é a API).
export default function Fracoes() {
  const { eAdmin } = useSessao();
  const local = useLocation(); // state.aviso: mensagem trazida da página "Lançar quotas"
  const titulo = useTitulo(eAdmin ? 'Frações' : 'As minhas frações');
  const { dados, erro, aCarregar, recarregar } = useDados('/apartments');
  const [soEmDivida, setSoEmDivida] = useState(false); // filtro do administrador

  const fracoes = dados?.data ?? [];

  // Valores derivados (não vão para o estado): calculados a partir dos dados da API
  const emDivida = fracoes.filter((f) => Number(f.pending_debt) > 0);
  const totalEmDivida = emDivida.reduce((soma, f) => soma + Number(f.pending_debt), 0);
  const visiveis = soEmDivida ? emDivida : fracoes;

  return (
    <section className="pagina" aria-labelledby="titulo-fracoes" aria-busy={aCarregar}>
      <header className="pagina__cabecalho">
        <h1 id="titulo-fracoes" ref={titulo} tabIndex={-1}>
          {eAdmin ? 'Frações' : 'As minhas frações'}
        </h1>
        {fracoes.length > 0 && (
          <p className="pagina__resumo">{resumo(eAdmin, fracoes, emDivida, totalEmDivida)}</p>
        )}
        {/* Só o administrador (a API devolve 403 aos outros) */}
        {eAdmin && (
          <div className="pagina__acoes">
            <Link to="/fracoes/lancar-quotas" className="botao botao--principal">
              Lançar quotas
            </Link>
            <Link to="/fracoes/novo-proprietario" className="botao">
              Novo proprietário
            </Link>
          </div>
        )}
        {local.state?.aviso && (
          <p className="aviso" role="status">
            {local.state.aviso}
          </p>
        )}
      </header>

      {aCarregar && !dados && <MensagemEstado tipo="a-carregar" texto="A carregar as frações…" />}

      {erro && (
        <MensagemEstado
          tipo="erro"
          texto={'Não foi possível carregar as frações. ' + textoDoErro(erro)}
          aoTentarNovamente={recarregar}
        />
      )}

      {dados && fracoes.length === 0 && (
        <MensagemEstado
          tipo="vazio"
          texto={eAdmin ? 'Ainda não há frações registadas.' : 'Não tem frações associadas.'}
        />
      )}

      {/* Filtro (input controlado): só faz sentido para quem vê o prédio todo */}
      {eAdmin && emDivida.length > 0 && (
        <label className="filtro">
          <input
            type="checkbox"
            checked={soEmDivida}
            onChange={(evento) => setSoEmDivida(evento.target.checked)}
          />
          Mostrar só as frações com quotas por pagar
        </label>
      )}

      {visiveis.length > 0 && (
        <ul className="lista-cartoes" aria-label="Frações">
          {visiveis.map((fracao) => (
            <li key={fracao.id}>
              <CartaoFracao fracao={fracao} mostrarProprietario={eAdmin} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Frase de resumo por baixo do título
function resumo(eAdmin, fracoes, emDivida, totalEmDivida) {
  if (emDivida.length === 0) return 'Todas as quotas estão pagas.';
  if (!eAdmin) return 'Tem ' + formatarEuros(totalEmDivida) + ' em quotas por pagar.';
  return (
    emDivida.length +
    ' de ' +
    fracoes.length +
    ' frações com quotas por pagar, ' +
    formatarEuros(totalEmDivida) +
    ' no total.'
  );
}

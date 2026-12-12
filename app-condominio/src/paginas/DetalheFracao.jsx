import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { useSessao } from '../sessao/useSessao.js';
import MensagemEstado from '../componentes/MensagemEstado.jsx';
import PagarQuota from '../componentes/PagarQuota.jsx';
import TabelaQuotas from '../componentes/TabelaQuotas.jsx';
import Icone from '../componentes/Icone.jsx';
import { formatarEuros } from '../utils/formatarMoeda.js';

// Detalhe: GET /apartments/{id} (saldo e histórico de quotas) e pagamento (POST /fees/{id}/pay)
// O proprietário só abre as suas frações: nas dos outros a API responde 403.
export default function DetalheFracao() {
  const { id } = useParams();
  const { eAdmin } = useSessao();
  const local = useLocation(); // state.aviso: mensagem trazida da página "Novo proprietário"
  const { dados, erro, aCarregar, recarregar } = useDados('/apartments/' + id);

  const [quotaAPagar, setQuotaAPagar] = useState(null); // quota escolhida: abre a janela
  const [aviso, setAviso] = useState({ id: null, texto: '' });
  const mensagemAviso = useRef(null);

  // Depois de pagar, o botão "Pagar" pode desaparecer (quota paga): o foco vai para o aviso
  useEffect(() => {
    if (aviso.texto) mensagemAviso.current?.focus();
  }, [aviso]);

  const fracao = dados?.data;
  const nome = fracao ? 'Fração ' + fracao.door_number : 'Fração';
  const titulo = useTitulo(nome);

  function depoisDePagar(texto) {
    setAviso({ id, texto });
    recarregar(); // a API recalcula o saldo; o React não faz contas ao dinheiro
  }

  return (
    <article className="pagina" aria-labelledby="titulo-fracao" aria-busy={aCarregar}>
      <p className="voltar">
        <Link to="/fracoes">{eAdmin ? 'Todas as frações' : 'As minhas frações'}</Link>
      </p>

      <header className="pagina__cabecalho">
        <h1 id="titulo-fracao" ref={titulo} tabIndex={-1}>
          {nome}
        </h1>
        {fracao && (
          <p className="pagina__resumo">
            {fracao.floor}.º piso, {fracao.owner ? fracao.owner.name : 'sem proprietário'}
          </p>
        )}
        {local.state?.aviso && (
          <p className="aviso" role="status">
            {local.state.aviso}
          </p>
        )}
      </header>

      {aCarregar && !fracao && <MensagemEstado tipo="a-carregar" texto="A carregar a fração…" />}

      {erro && <MensagemEstado tipo="erro" {...mensagemDeErro(erro, recarregar)} />}

      {fracao && (
        <div className="detalhe-fracao">
          {/* Saldo: lista de descrição (termo + valor), calculada pela API */}
          <section className="painel" aria-labelledby="titulo-saldo">
            <h2 id="titulo-saldo">
              <Icone nome="saldo" />
              Saldo
            </h2>
            <dl className="saldo">
              <div className="saldo__linha">
                <dt>Total das quotas</dt>
                <dd>{formatarEuros(fracao.total_billed)}</dd>
              </div>
              <div className="saldo__linha">
                <dt>Total pago</dt>
                <dd>{formatarEuros(fracao.total_paid)}</dd>
              </div>
              <div
                className={
                  'saldo__linha saldo__linha--total' +
                  (Number(fracao.pending_debt) > 0 ? ' saldo__linha--divida' : '')
                }
              >
                <dt>Em dívida</dt>
                <dd>{formatarEuros(fracao.pending_debt)}</dd>
              </div>
            </dl>
          </section>

          <section className="painel quotas" aria-labelledby="titulo-quotas">
            <h2 id="titulo-quotas">
              <Icone nome="quotas" />
              Quotas
            </h2>

            {/* Sempre presente: o leitor de ecrã anuncia o texto quando ele muda */}
            <p className="aviso" role="status" ref={mensagemAviso} tabIndex={-1}>
              {aviso.id === id ? aviso.texto : ''}
            </p>

            {fracao.fees.length > 0 ? (
              <TabelaQuotas quotas={fracao.fees} aoEscolherPagar={setQuotaAPagar} />
            ) : (
              <MensagemEstado tipo="vazio" texto="Ainda não há quotas lançadas para esta fração." />
            )}
          </section>
        </div>
      )}

      {/* key: se escolher outra quota, a janela começa de novo, com o valor dessa quota */}
      {quotaAPagar && (
        <PagarQuota
          key={quotaAPagar.id}
          quota={quotaAPagar}
          aoFechar={() => setQuotaAPagar(null)}
          aoPagar={depoisDePagar}
        />
      )}
    </article>
  );
}

// 403 e 404 não se resolvem a tentar outra vez: só nos outros erros aparece o botão
function mensagemDeErro(erro, recarregar) {
  if (erro.status === 403) return { texto: 'Esta fração não é sua, por isso não a pode ver.' };
  if (erro.status === 404) return { texto: 'Esta fração não existe.' };
  return {
    texto: 'Não foi possível carregar a fração. ' + textoDoErro(erro),
    aoTentarNovamente: recarregar,
  };
}

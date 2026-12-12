import { Link } from 'react-router';
import { textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { useSessao } from '../sessao/useSessao.js';
import CartaoFracao from '../componentes/CartaoFracao.jsx';
import Indicador from '../componentes/Indicador.jsx';
import ListaDevedores from '../componentes/ListaDevedores.jsx';
import MensagemEstado from '../componentes/MensagemEstado.jsx';
import ProximaAssembleia from '../componentes/ProximaAssembleia.jsx';
import Icone from '../componentes/Icone.jsx';
import { formatarEuros } from '../utils/formatarMoeda.js';
import { formatarData } from '../utils/formatarData.js';

const porData = (a, b) => a.date.localeCompare(b.date);

// Página inicial (rota "/"): o resumo do que importa a quem entra.
// Junta três pedidos que as outras páginas já usam: /assemblies, /apartments e /incidents.
// O proprietário recebe só o que é das suas frações e o administrador o prédio todo (decide a API).
export default function Painel() {
  const { utilizador, eAdmin } = useSessao();
  const titulo = useTitulo('Início');
  const assembleias = useDados('/assemblies');
  const apartamentos = useDados('/apartments');
  const ocorrencias = useDados('/incidents');

  const fracoes = apartamentos.dados?.data ?? [];
  const abertas = (assembleias.dados?.data ?? []).filter((a) => a.status === 'open').sort(porData);
  const proxima = abertas[0];
  const primeiroNome = utilizador.name.split(' ')[0];

  const porResolver = (ocorrencias.dados?.data ?? []).filter((o) => o.status !== 'resolved');

  const aCarregar = assembleias.aCarregar || apartamentos.aCarregar || ocorrencias.aCarregar;
  const temDados = assembleias.dados && apartamentos.dados && ocorrencias.dados;

  return (
    <section className="pagina" aria-labelledby="titulo-painel" aria-busy={aCarregar}>
      <header className="pagina__cabecalho">
        <h1 id="titulo-painel" ref={titulo} tabIndex={-1}>
          Olá, {primeiroNome}
        </h1>
        <p className="pagina__resumo">
          {eAdmin
            ? 'O estado do prédio: quotas por cobrar e assembleias em curso.'
            : 'O resumo das suas frações e das assembleias do prédio.'}
        </p>
        {eAdmin && (
          <Link to="/assembleias/nova" className="botao botao--principal pagina__acao">
            Nova assembleia
          </Link>
        )}
      </header>

      {aCarregar && !temDados && <MensagemEstado tipo="a-carregar" texto="A carregar o resumo…" />}

      {[assembleias, apartamentos, ocorrencias].map(
        (pedido, i) =>
          pedido.erro && (
            <MensagemEstado
              key={i}
              tipo="erro"
              texto={'Não foi possível carregar o resumo. ' + textoDoErro(pedido.erro)}
              aoTentarNovamente={pedido.recarregar}
            />
          ),
      )}

      {temDados && (
        <>
          {/* Os números principais, em cartões que se arrumam sozinhos (auto-fit, S04) */}
          <section aria-labelledby="titulo-indicadores">
            <h2 id="titulo-indicadores" className="sr-only">
              Resumo
            </h2>
            <div className="indicadores">
              {eAdmin ? (
                <IndicadoresAdmin fracoes={fracoes} abertas={abertas} />
              ) : (
                <IndicadoresProprietario fracoes={fracoes} abertas={abertas} />
              )}
              <IndicadorOcorrencias porResolver={porResolver} />
            </div>
          </section>

          <div className="painel-inicio">
            {proxima ? (
              <ProximaAssembleia assembleia={proxima} minhasFracoes={fracoes} eAdmin={eAdmin} />
            ) : (
              <section className="painel" aria-labelledby="titulo-proxima">
                <h2 id="titulo-proxima">
                  <Icone nome="assembleias" />
                  Próxima assembleia
                </h2>
                <p className="detalhe__nota">Não há assembleias marcadas de momento.</p>
              </section>
            )}

            {eAdmin ? (
              <ListaDevedores fracoes={fracoes} />
            ) : (
              <section className="painel" aria-labelledby="titulo-minhas">
                <h2 id="titulo-minhas">
                  <Icone nome="fracoes" />
                  {fracoes.length === 1 ? 'A sua fração' : 'As suas frações'}
                </h2>
                {fracoes.length === 0 ? (
                  <p className="detalhe__nota">Não tem frações associadas.</p>
                ) : (
                  <ul className="lista-cartoes">
                    {fracoes.map((fracao) => (
                      <li key={fracao.id}>
                        <CartaoFracao fracao={fracao} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function somaDasDividas(fracoes) {
  return fracoes.reduce((soma, f) => soma + Number(f.pending_debt), 0);
}

// Proprietário: o que deve, as assembleias abertas e as suas frações
function IndicadoresProprietario({ fracoes, abertas }) {
  const divida = somaDasDividas(fracoes);
  const emDivida = fracoes.filter((f) => Number(f.pending_debt) > 0);
  // Com uma só fração, o link leva logo à página onde se paga
  const paraQuotas = fracoes.length === 1 ? '/fracoes/' + fracoes[0].id : '/fracoes';

  return (
    <>
      <Indicador
        rotulo="Em dívida"
        valor={formatarEuros(divida)}
        tom={divida > 0 ? 'alerta' : 'ok'}
        detalhe={
          divida > 0
            ? 'Quotas por pagar em ' +
              (emDivida.length === 1 ? '1 fração.' : emDivida.length + ' frações.')
            : 'Tem as quotas todas pagas.'
        }
        ligacao={fracoes.length > 0 ? { para: paraQuotas, texto: 'Ver as quotas' } : undefined}
      />
      <IndicadorAssembleias abertas={abertas} />
    </>
  );
}

// Administrador: dinheiro por cobrar, frações em dia e assembleias abertas
function IndicadoresAdmin({ fracoes, abertas }) {
  const divida = somaDasDividas(fracoes);
  const emDia = fracoes.filter((f) => Number(f.pending_debt) === 0).length;

  return (
    <>
      <Indicador
        rotulo="Quotas por cobrar"
        valor={formatarEuros(divida)}
        tom={divida > 0 ? 'alerta' : 'ok'}
        detalhe={
          divida > 0
            ? 'Em ' + (fracoes.length - emDia) + ' das ' + fracoes.length + ' frações.'
            : 'Não há quotas em atraso.'
        }
      />
      <Indicador
        rotulo="Frações em dia"
        valor={emDia + ' de ' + fracoes.length}
        proporcao={fracoes.length > 0 ? emDia / fracoes.length : 0}
        detalhe={
          emDia === fracoes.length
            ? 'Todas as frações têm as quotas pagas.'
            : 'Frações sem nenhuma quota por pagar.'
        }
        ligacao={{ para: '/fracoes', texto: 'Ver as frações' }}
      />
      <IndicadorAssembleias abertas={abertas} />
    </>
  );
}

// Comum aos dois papéis
function IndicadorOcorrencias({ porResolver }) {
  const emResolucao = porResolver.filter((o) => o.status === 'in_progress').length;
  return (
    <Indicador
      rotulo="Ocorrências por resolver"
      valor={porResolver.length}
      detalhe={
        porResolver.length === 0
          ? 'Não há avarias por tratar.'
          : emResolucao + ' em resolução e ' + (porResolver.length - emResolucao) + ' por começar.'
      }
      ligacao={{ para: '/ocorrencias', texto: 'Ver as ocorrências' }}
    />
  );
}

// Comum aos dois papéis
function IndicadorAssembleias({ abertas }) {
  return (
    <Indicador
      rotulo="Assembleias abertas"
      valor={abertas.length}
      detalhe={
        abertas.length === 0
          ? 'Não há votações a decorrer.'
          : 'A próxima é a ' + formatarData(abertas[0].date) + '.'
      }
      ligacao={{ para: '/assembleias', texto: 'Ver as assembleias' }}
    />
  );
}

import { Link } from 'react-router';
import { textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import Fachada from './Fachada.jsx';
import MensagemEstado from './MensagemEstado.jsx';
import { desenhoDoPredio } from '../utils/desenhoDoPredio.js';
import { diasAte, partesDaData } from '../utils/formatarData.js';
import Icone from './Icone.jsx';

// Painel: a próxima assembleia aberta, com a fachada do prédio (janelas acesas = frações
// que já votaram), o quórum e o que este utilizador tem de fazer.
// Pede os resultados (GET /assemblies/{id}/results) só desta assembleia.
//   minhasFracoes → as frações do proprietário (para saber se já votou)
export default function ProximaAssembleia({ assembleia, minhasFracoes, eAdmin }) {
  const { dados, erro, recarregar } = useDados('/assemblies/' + assembleia.id + '/results');
  const resultados = dados?.data;
  const data = partesDaData(assembleia.date);
  const endereco = '/assembleias/' + assembleia.id;

  return (
    <section className="painel proxima" aria-labelledby="titulo-proxima">
      <h2 id="titulo-proxima">
        <Icone nome="assembleias" />
        Próxima assembleia
      </h2>

      <div className="proxima__cabecalho">
        {/* A mesma "folha" de data da lista de assembleias (classes do cartão) */}
        <time className="cartao__data" dateTime={assembleia.date}>
          <span className="cartao__dia">{data.dia}</span>
          <span className="cartao__mes">{data.mes}</span>
          <span className="cartao__ano">{data.ano}</span>
        </time>
        <div className="proxima__texto">
          <h3 className="proxima__titulo">
            <Link to={endereco}>{assembleia.title}</Link>
          </h3>
          <p className="proxima__quando">
            Às {data.hora}, <strong>{diasAte(assembleia.date)}</strong>
          </p>
        </div>
      </div>

      {erro && (
        <MensagemEstado
          tipo="erro"
          texto={'Não foi possível carregar a votação. ' + textoDoErro(erro)}
          aoTentarNovamente={recarregar}
        />
      )}
      {!resultados && !erro && <MensagemEstado tipo="a-carregar" texto="A carregar a votação…" />}

      {resultados && (
        <Votacao
          resultados={resultados}
          minhasFracoes={minhasFracoes}
          eAdmin={eAdmin}
          endereco={endereco}
        />
      )}
    </section>
  );
}

// Fachada, quórum e o próximo passo para quem está a ver
function Votacao({ resultados, minhasFracoes, eAdmin, endereco }) {
  const quorum = resultados.quorum_validation;
  const votos = quorum.total_votes_registered;
  const faltam = Math.max(0, quorum.quorum_required - votos);

  // Frações deste proprietário que ainda não votaram (valores derivados, não vão para o estado)
  const jaVotaram = new Set(resultados.fractions.filter((f) => f.voted).map((f) => f.id));
  const porVotar = minhasFracoes.filter((f) => !jaVotaram.has(f.id));

  return (
    <>
      <div className="proxima__votacao">
        <Fachada className="proxima__fachada" {...desenhoDoPredio(resultados.fractions)} />
        <div>
          <p className="proxima__contagem">
            <strong className="contagem__numero">{votos}</strong> de{' '}
            {quorum.total_apartments_in_condo} frações já votaram
          </p>
          <p className={quorum.quorum_achieved ? 'quorum quorum--atingido' : 'quorum'}>
            {quorum.quorum_achieved
              ? 'Quórum atingido.'
              : faltam === 1
                ? 'Falta 1 voto para o quórum.'
                : 'Faltam ' + faltam + ' votos para o quórum.'}
          </p>
        </div>
      </div>

      <div className="proxima__acao">
        <p className="proxima__estado">{textoDoEstado(eAdmin, minhasFracoes, porVotar)}</p>
        <Link
          to={endereco}
          className={'botao' + (!eAdmin && porVotar.length > 0 ? ' botao--principal' : '')}
        >
          {!eAdmin && porVotar.length > 0 ? 'Votar agora' : 'Ver a assembleia'}
        </Link>
      </div>
    </>
  );
}

// O que este utilizador tem por fazer nesta assembleia
function textoDoEstado(eAdmin, minhasFracoes, porVotar) {
  if (eAdmin) return 'Pode registar o voto de qualquer fração na página da assembleia.';
  if (minhasFracoes.length === 0) return 'Não tem frações associadas, por isso não pode votar.';
  if (porVotar.length === 0) return 'Já votou nesta assembleia. Obrigado!';
  if (minhasFracoes.length === 1) return 'Ainda não votou nesta assembleia.';
  return 'Ainda falta votar com ' + porVotar.map((f) => f.door_number).join(' e ') + '.';
}

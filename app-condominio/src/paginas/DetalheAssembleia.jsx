import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { useSessao } from '../sessao/useSessao.js';
import EncerrarAssembleia from '../componentes/EncerrarAssembleia.jsx';
import EtiquetaEstado from '../componentes/EtiquetaEstado.jsx';
import FormularioVoto from '../componentes/FormularioVoto.jsx';
import MensagemEstado from '../componentes/MensagemEstado.jsx';
import ResultadosVotacao from '../componentes/ResultadosVotacao.jsx';
import Icone from '../componentes/Icone.jsx';
import { formatarData } from '../utils/formatarData.js';

// Detalhe: GET /assemblies/{id}, com os resultados (GET .../results), o voto (POST .../votes)
// e, para o administrador, o encerramento (POST .../close)
export default function DetalheAssembleia() {
  const { id } = useParams(); // o ":id" do endereço /assembleias/:id (é texto)
  const { eAdmin } = useSessao();
  const local = useLocation(); // state.aviso: mensagem trazida da página "Nova assembleia"

  const detalhe = useDados('/assemblies/' + id);
  const votacao = useDados('/assemblies/' + id + '/results');
  // O proprietário recebe só as suas frações; o administrador recebe todas
  const apartamentos = useDados('/apartments');

  // Mensagem de sucesso da última ação (votar, encerrar).
  // Guarda o id: ao mudar de assembleia deixa de contar.
  const [aviso, setAviso] = useState({ id: null, texto: '' });
  const mensagemAviso = useRef(null);

  // Depois de uma ação, o foco vai para a mensagem de sucesso: o formulário ou o botão
  // podem desaparecer e quem usa teclado ficava sem saber onde está.
  // É um efeito legítimo: sincroniza o foco do DOM depois de o React desenhar a mensagem.
  useEffect(() => {
    if (aviso.texto) mensagemAviso.current?.focus();
  }, [aviso]);

  const assembleia = detalhe.dados?.data;
  const resultados = votacao.dados?.data;
  const titulo = useTitulo(assembleia ? assembleia.title : 'Assembleia');

  // Frações em que ainda se pode votar: as minhas que não aparecem como "voted"
  const jaVotaram = new Set(resultados?.fractions.filter((f) => f.voted).map((f) => f.id));
  const minhas = apartamentos.dados?.data ?? [];
  const disponiveis = minhas
    .filter((fracao) => !jaVotaram.has(fracao.id))
    .sort((a, b) => a.id - b.id); // pela ordem do prédio (Esq antes de Dto)

  // Depois de votar ou encerrar: mostra o aviso e volta a pedir os dados à API
  function atualizarComAviso(texto) {
    setAviso({ id, texto });
    detalhe.recarregar();
    votacao.recarregar();
  }

  return (
    <article className="pagina" aria-labelledby="titulo-detalhe" aria-busy={detalhe.aCarregar}>
      <p className="voltar">
        <Link to="/assembleias">Todas as assembleias</Link>
      </p>

      <header className="pagina__cabecalho">
        {assembleia && <EtiquetaEstado estado={assembleia.status} />}
        <h1 id="titulo-detalhe" ref={titulo} tabIndex={-1}>
          {assembleia ? assembleia.title : 'Assembleia'}
        </h1>
        {assembleia && (
          <p className="pagina__resumo">
            <time dateTime={assembleia.date}>{formatarData(assembleia.date)}</time>
          </p>
        )}
      </header>

      {detalhe.aCarregar && !assembleia && (
        <MensagemEstado tipo="a-carregar" texto="A carregar a assembleia…" />
      )}

      {detalhe.erro &&
        (detalhe.erro.status === 404 ? (
          <MensagemEstado tipo="erro" texto="Esta assembleia não existe." />
        ) : (
          <MensagemEstado
            tipo="erro"
            texto={textoDoErro(detalhe.erro)}
            aoTentarNovamente={detalhe.recarregar}
          />
        ))}

      {assembleia && (
        <div className="detalhe">
          <section className="painel detalhe__ordem" aria-labelledby="titulo-ordem">
            <h2 id="titulo-ordem">
              <Icone nome="ordem" />
              Ordem de trabalhos
            </h2>
            <p className="ordem-trabalhos">{assembleia.description}</p>
          </section>

          <aside className="painel detalhe__votacao" aria-labelledby="titulo-votacao">
            <h2 id="titulo-votacao">
              <Icone nome="votacao" />
              Votação
            </h2>

            {resultados && <ResultadosVotacao resultados={resultados} />}
            {votacao.aCarregar && !resultados && (
              <MensagemEstado tipo="a-carregar" texto="A carregar os resultados…" />
            )}
            {votacao.erro && (
              <MensagemEstado
                tipo="erro"
                texto={'Não foi possível carregar os resultados. ' + textoDoErro(votacao.erro)}
                aoTentarNovamente={votacao.recarregar}
              />
            )}

            {/* Sempre presente: o leitor de ecrã anuncia o texto quando ele aparece (S12) */}
            <p className="aviso" role="status" ref={mensagemAviso} tabIndex={-1}>
              {aviso.id === id ? aviso.texto : (local.state?.aviso ?? '')}
            </p>

            {assembleia.status === 'open' &&
              resultados &&
              apartamentos.dados &&
              (disponiveis.length > 0 ? (
                <FormularioVoto
                  assembleiaId={id}
                  fracoes={disponiveis}
                  eAdmin={eAdmin}
                  aoVotar={atualizarComAviso}
                />
              ) : (
                <p className="detalhe__nota">{textoSemVoto(minhas.length, eAdmin)}</p>
              ))}

            {/* Encerrar: só o administrador, e só com quórum (a API recusa sem ele, com 400) */}
            {eAdmin &&
              assembleia.status === 'open' &&
              resultados &&
              (resultados.quorum_validation.quorum_achieved ? (
                <EncerrarAssembleia
                  assembleiaId={id}
                  titulo={assembleia.title}
                  aoEncerrar={atualizarComAviso}
                />
              ) : (
                <p className="detalhe__nota encerrar">
                  Pode encerrar a assembleia quando houver quórum.
                </p>
              ))}

            {assembleia.status === 'closed' && (
              <p className="detalhe__nota">A votação terminou com o encerramento da assembleia.</p>
            )}
          </aside>
        </div>
      )}
    </article>
  );
}

// Porque não aparece o formulário de voto
function textoSemVoto(numeroDeFracoes, eAdmin) {
  if (eAdmin) return 'Todas as frações já votaram nesta assembleia.';
  if (numeroDeFracoes === 0) return 'Não tem frações associadas, por isso não pode votar.';
  if (numeroDeFracoes === 1) return 'A sua fração já votou nesta assembleia.';
  return 'As suas frações já votaram nesta assembleia.';
}

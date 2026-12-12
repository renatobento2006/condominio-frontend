import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { pedido, textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { useSessao } from '../sessao/useSessao.js';
import CartaoOcorrencia from '../componentes/CartaoOcorrencia.jsx';
import MensagemEstado from '../componentes/MensagemEstado.jsx';

// Mensagem de sucesso para cada estado novo
const AVISOS = {
  open: 'foi reaberta.',
  in_progress: 'está em resolução.',
  resolved: 'está resolvida.',
};

// Listagem: GET /incidents e, para o administrador, PATCH /incidents/{id}
// A API devolve todas ao administrador e só as das suas frações ao proprietário.
export default function Ocorrencias() {
  const titulo = useTitulo('Ocorrências');
  const { eAdmin } = useSessao();
  const local = useLocation(); // state.aviso: mensagem trazida da página "Nova ocorrência"
  const { dados, erro, aCarregar, recarregar } = useDados('/incidents');

  const [aviso, setAviso] = useState('');
  const [erroEstado, setErroEstado] = useState('');
  const [aEnviar, setAEnviar] = useState(false);
  const mensagemAviso = useRef(null);

  // Depois de mudar o estado, o cartão pode passar para o outro grupo e o botão
  // desaparecer: o foco vai para a mensagem, para quem usa teclado não se perder
  useEffect(() => {
    if (aviso) mensagemAviso.current?.focus();
  }, [aviso]);

  // Valores derivados: a API já as manda da mais recente para a mais antiga
  const ocorrencias = dados?.data ?? [];
  const porResolver = ocorrencias.filter((o) => o.status !== 'resolved');
  const resolvidas = ocorrencias.filter((o) => o.status === 'resolved');

  async function mudarEstado(ocorrencia, estado) {
    if (aEnviar) return;
    setErroEstado('');
    setAEnviar(true);
    try {
      await pedido('/incidents/' + ocorrencia.id, { metodo: 'PATCH', corpo: { status: estado } });
      setAviso('A ocorrência "' + ocorrencia.title + '" ' + AVISOS[estado]);
      recarregar();
    } catch (e) {
      setErroEstado(textoDoErro(e));
    } finally {
      setAEnviar(false);
    }
  }

  const grupos = [
    { id: 'por-resolver', titulo: 'Por resolver', lista: porResolver },
    { id: 'resolvidas', titulo: 'Resolvidas', lista: resolvidas },
  ];

  return (
    <section className="pagina" aria-labelledby="titulo-ocorrencias" aria-busy={aCarregar}>
      <header className="pagina__cabecalho">
        <h1 id="titulo-ocorrencias" ref={titulo} tabIndex={-1}>
          Ocorrências
        </h1>
        <p className="pagina__resumo">
          {eAdmin
            ? 'Avarias e problemas do prédio comunicados pelas frações.'
            : 'Avarias e problemas que comunicou à administração.'}
        </p>
        <Link to="/ocorrencias/nova" className="botao botao--principal pagina__acao">
          Nova ocorrência
        </Link>
      </header>

      {/* Sempre presente: o leitor de ecrã anuncia o texto quando ele muda */}
      <p className="aviso" role="status" ref={mensagemAviso} tabIndex={-1}>
        {aviso || (local.state?.aviso ?? '')}
      </p>
      {erroEstado && <MensagemEstado tipo="erro" texto={erroEstado} />}

      {aCarregar && !dados && (
        <MensagemEstado tipo="a-carregar" texto="A carregar as ocorrências…" />
      )}

      {erro && (
        <MensagemEstado
          tipo="erro"
          texto={'Não foi possível carregar as ocorrências. ' + textoDoErro(erro)}
          aoTentarNovamente={recarregar}
        />
      )}

      {dados && ocorrencias.length === 0 && (
        <MensagemEstado tipo="vazio" texto="Não há ocorrências registadas." />
      )}

      {grupos.map(
        (grupo) =>
          grupo.lista.length > 0 && (
            <section key={grupo.id} className="grupo" aria-labelledby={'titulo-' + grupo.id}>
              <h2 id={'titulo-' + grupo.id} className="grupo__titulo">
                {grupo.titulo}
              </h2>
              <ul className="lista-cartoes">
                {grupo.lista.map((ocorrencia) => (
                  <li key={ocorrencia.id}>
                    <CartaoOcorrencia
                      ocorrencia={ocorrencia}
                      aoMudarEstado={eAdmin ? mudarEstado : undefined}
                      aEnviar={aEnviar}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ),
      )}
    </section>
  );
}

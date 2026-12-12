import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ErroAPI, pedido, textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import MensagemEstado from '../componentes/MensagemEstado.jsx';

const VAZIO = { apartment_id: '', title: '', description: '' };

// Os dois papéis: GET /apartments (as frações que se podem escolher) e POST /incidents
export default function NovaOcorrencia() {
  const titulo = useTitulo('Nova ocorrência');
  const navegar = useNavigate();
  const { dados, erro, aCarregar, recarregar } = useDados('/apartments');

  const [campos, setCampos] = useState(VAZIO);
  const [erros, setErros] = useState({}); // erros 422 por campo
  const [erroGeral, setErroGeral] = useState(''); // 403, rede…
  const [aEnviar, setAEnviar] = useState(false);

  const fracoes = dados?.data ?? [];
  // Com uma só fração não há nada a escolher: usa-se essa (como no voto)
  const unica = fracoes.length === 1 ? fracoes[0] : null;

  function mudar(evento) {
    const { name, value } = evento.target;
    setCampos((atuais) => ({ ...atuais, [name]: value }));
    setErros((atuais) => ({ ...atuais, [name]: undefined }));
  }

  async function submeter(evento) {
    evento.preventDefault();
    if (aEnviar) return;
    setErroGeral('');
    setAEnviar(true);
    try {
      await pedido('/incidents', {
        metodo: 'POST',
        corpo: { ...campos, apartment_id: unica ? unica.id : campos.apartment_id },
      });
      navegar('/ocorrencias', { state: { aviso: 'Ocorrência registada.' } });
    } catch (e) {
      if (e instanceof ErroAPI && e.status === 422) setErros(e.dados.errors);
      else setErroGeral(textoDoErro(e));
      setAEnviar(false);
    }
  }

  // Propriedades comuns aos campos: ligam cada um à sua mensagem de erro
  const ligar = (nome) => ({
    id: nome,
    name: nome,
    value: campos[nome],
    onChange: mudar,
    'aria-invalid': Boolean(erros[nome]),
    'aria-describedby': (nome === 'description' ? 'ajuda-description ' : '') + 'erro-' + nome,
  });

  return (
    <section
      className="pagina pagina--estreita"
      aria-labelledby="titulo-nova-ocorrencia"
      aria-busy={aCarregar}
    >
      <p className="voltar">
        <Link to="/ocorrencias">Todas as ocorrências</Link>
      </p>

      <header className="pagina__cabecalho">
        <h1 id="titulo-nova-ocorrencia" ref={titulo} tabIndex={-1}>
          Nova ocorrência
        </h1>
        <p className="pagina__resumo">Comunique uma avaria ou um problema à administração.</p>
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
          texto="Não tem frações associadas, por isso não pode registar ocorrências."
        />
      )}

      {fracoes.length > 0 && (
        <form className="painel formulario" onSubmit={submeter} noValidate>
          {unica ? (
            <p className="voto__fracao">
              Fração <strong>{unica.door_number}</strong>
            </p>
          ) : (
            <div className="campo">
              <label htmlFor="apartment_id">Fração</label>
              <select {...ligar('apartment_id')}>
                <option value="">Escolha a fração</option>
                {fracoes.map((fracao) => (
                  <option key={fracao.id} value={fracao.id}>
                    {fracao.door_number}
                  </option>
                ))}
              </select>
              <p id="erro-apartment_id" className="campo__erro">
                {erros.apartment_id?.[0]}
              </p>
            </div>
          )}

          <div className="campo">
            <label htmlFor="title">Título</label>
            <input type="text" maxLength={255} {...ligar('title')} />
            <p id="erro-title" className="campo__erro">
              {erros.title?.[0]}
            </p>
          </div>

          <div className="campo">
            <label htmlFor="description">Descrição</label>
            <p id="ajuda-description" className="campo__ajuda">
              Diga onde é e desde quando, por exemplo: a luz do 2.º piso não acende desde ontem.
            </p>
            <textarea rows={5} {...ligar('description')} />
            <p id="erro-description" className="campo__erro">
              {erros.description?.[0]}
            </p>
          </div>

          {erroGeral && (
            <p className="estado estado--erro" role="alert">
              {erroGeral}
            </p>
          )}

          <div className="formulario__acoes">
            <button type="submit" className="botao botao--principal" aria-disabled={aEnviar}>
              {aEnviar ? 'A registar…' : 'Registar ocorrência'}
            </button>
            <Link to="/ocorrencias" className="botao">
              Cancelar
            </Link>
          </div>
        </form>
      )}
    </section>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ErroAPI, pedido, textoDoErro } from '../api.js';
import { useTitulo } from '../hooks/useTitulo.js';

const VAZIO = { title: '', date: '', description: '' };

// Data e hora atuais no formato do <input type="datetime-local">: "2026-12-09T19:30"
function agoraParaInput() {
  const agora = new Date();
  agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset()); // hora local, não UTC
  return agora.toISOString().slice(0, 16);
}

// Página só do administrador: POST /assemblies
export default function NovaAssembleia() {
  const titulo = useTitulo('Nova assembleia');
  const navegar = useNavigate();

  const [campos, setCampos] = useState(VAZIO);
  const [erros, setErros] = useState({}); // erros 422 por campo
  const [erroGeral, setErroGeral] = useState(''); // 403, rede…
  const [aEnviar, setAEnviar] = useState(false);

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
      const resposta = await pedido('/assemblies', { metodo: 'POST', corpo: campos });
      // 201: abre a assembleia criada e leva um aviso para mostrar lá (state da navegação)
      navegar('/assembleias/' + resposta.data.id, {
        state: { aviso: 'Assembleia convocada. Os proprietários já podem votar.' },
      });
    } catch (erro) {
      if (erro instanceof ErroAPI && erro.status === 422) setErros(erro.dados.errors);
      else setErroGeral(textoDoErro(erro));
      setAEnviar(false);
    }
  }

  // Propriedades comuns aos três campos: ligam o campo à sua mensagem de erro
  const ligar = (nome) => ({
    id: nome,
    name: nome,
    value: campos[nome],
    onChange: mudar,
    'aria-invalid': Boolean(erros[nome]),
    'aria-describedby': (nome === 'description' ? 'ajuda-description ' : '') + 'erro-' + nome,
  });

  return (
    <section className="pagina pagina--estreita" aria-labelledby="titulo-nova">
      <p className="voltar">
        <Link to="/assembleias">Todas as assembleias</Link>
      </p>

      <header className="pagina__cabecalho">
        <h1 id="titulo-nova" ref={titulo} tabIndex={-1}>
          Nova assembleia
        </h1>
        <p className="pagina__resumo">
          Depois de convocada, a assembleia fica aberta e cada fração pode votar uma vez.
        </p>
      </header>

      <form className="painel formulario" onSubmit={submeter} noValidate>
        <div className="campo">
          <label htmlFor="title">Título</label>
          <input type="text" maxLength={255} {...ligar('title')} />
          <p id="erro-title" className="campo__erro">
            {erros.title?.[0]}
          </p>
        </div>

        <div className="campo">
          <label htmlFor="date">Data e hora</label>
          {/* min: o browser não deixa escolher datas passadas (a API também o verifica) */}
          <input type="datetime-local" min={agoraParaInput()} {...ligar('date')} />
          <p id="erro-date" className="campo__erro">
            {erros.date?.[0]}
          </p>
        </div>

        <div className="campo">
          <label htmlFor="description">Ordem de trabalhos</label>
          <p id="ajuda-description" className="campo__ajuda">
            Escreva um ponto por linha, por exemplo: 1. Aprovação das contas.
          </p>
          <textarea rows={6} {...ligar('description')} />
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
            {aEnviar ? 'A convocar…' : 'Convocar assembleia'}
          </button>
          <Link to="/assembleias" className="botao">
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}

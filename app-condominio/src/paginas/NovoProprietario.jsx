import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ErroAPI, pedido, textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import MensagemEstado from '../componentes/MensagemEstado.jsx';

const VAZIO = { name: '', email: '', password: '', apartment_id: '' };

// Página só do administrador: GET /apartments (para saber as frações livres) e POST /owners
export default function NovoProprietario() {
  const titulo = useTitulo('Novo proprietário');
  const navegar = useNavigate();
  const { dados, erro, aCarregar, recarregar } = useDados('/apartments');

  const [campos, setCampos] = useState(VAZIO);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [erros, setErros] = useState({}); // erros 422 por campo
  const [erroGeral, setErroGeral] = useState(''); // 403, rede…
  const [aEnviar, setAEnviar] = useState(false);

  // Valor derivado: só se pode escolher uma fração sem dono (a API também o verifica)
  const livres = (dados?.data ?? []).filter((fracao) => !fracao.owner);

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
      const resposta = await pedido('/owners', { metodo: 'POST', corpo: campos });
      // 201: abre a fração, já com o nome do novo dono, e leva um aviso (state da navegação)
      navegar('/fracoes/' + resposta.apartment.id, {
        state: {
          aviso: resposta.owner.name + ' já pode entrar com o email ' + resposta.owner.email + '.',
        },
      });
    } catch (erro) {
      if (erro instanceof ErroAPI && erro.status === 422) setErros(erro.dados.errors);
      else setErroGeral(textoDoErro(erro));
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
    'aria-describedby': (nome === 'password' ? 'ajuda-password ' : '') + 'erro-' + nome,
  });

  return (
    <section
      className="pagina pagina--estreita"
      aria-labelledby="titulo-proprietario"
      aria-busy={aCarregar}
    >
      <p className="voltar">
        <Link to="/fracoes">Todas as frações</Link>
      </p>

      <header className="pagina__cabecalho">
        <h1 id="titulo-proprietario" ref={titulo} tabIndex={-1}>
          Novo proprietário
        </h1>
        <p className="pagina__resumo">
          Cria a conta de acesso e associa-a a uma fração sem proprietário.
        </p>
      </header>

      {aCarregar && !dados && <MensagemEstado tipo="a-carregar" texto="A carregar as frações…" />}

      {erro && (
        <MensagemEstado
          tipo="erro"
          texto={'Não foi possível carregar as frações. ' + textoDoErro(erro)}
          aoTentarNovamente={recarregar}
        />
      )}

      {dados && livres.length === 0 && (
        <MensagemEstado tipo="vazio" texto="Todas as frações já têm proprietário." />
      )}

      {livres.length > 0 && (
        <form className="painel formulario" onSubmit={submeter} noValidate>
          <div className="campo">
            <label htmlFor="name">Nome</label>
            {/* autoComplete="off": são os dados de outra pessoa, não os de quem preenche */}
            <input type="text" maxLength={255} autoComplete="off" {...ligar('name')} />
            <p id="erro-name" className="campo__erro">
              {erros.name?.[0]}
            </p>
          </div>

          <div className="campo">
            <label htmlFor="email">Email</label>
            <input type="email" autoComplete="off" {...ligar('email')} />
            <p id="erro-email" className="campo__erro">
              {erros.email?.[0]}
            </p>
          </div>

          <div className="campo">
            <label htmlFor="password">Palavra-passe inicial</label>
            <p id="ajuda-password" className="campo__ajuda">
              Pelo menos 6 caracteres. Entregue-a ao proprietário: depois não volta a ser mostrada.
            </p>
            {/* new-password: o browser não preenche com a palavra-passe do administrador */}
            <input
              type={mostrarPassword ? 'text' : 'password'}
              autoComplete="new-password"
              {...ligar('password')}
            />
            <p id="erro-password" className="campo__erro">
              {erros.password?.[0]}
            </p>
          </div>

          <label className="filtro">
            <input
              type="checkbox"
              checked={mostrarPassword}
              onChange={(evento) => setMostrarPassword(evento.target.checked)}
            />
            Mostrar a palavra-passe
          </label>

          <div className="campo">
            <label htmlFor="apartment_id">Fração</label>
            <select {...ligar('apartment_id')}>
              <option value="">Escolha a fração</option>
              {livres.map((fracao) => (
                <option key={fracao.id} value={fracao.id}>
                  {fracao.door_number}
                </option>
              ))}
            </select>
            <p id="erro-apartment_id" className="campo__erro">
              {erros.apartment_id?.[0]}
            </p>
          </div>

          {erroGeral && (
            <p className="estado estado--erro" role="alert">
              {erroGeral}
            </p>
          )}

          <div className="formulario__acoes">
            <button type="submit" className="botao botao--principal" aria-disabled={aEnviar}>
              {aEnviar ? 'A registar…' : 'Registar proprietário'}
            </button>
            <Link to="/fracoes" className="botao">
              Cancelar
            </Link>
          </div>
        </form>
      )}
    </section>
  );
}

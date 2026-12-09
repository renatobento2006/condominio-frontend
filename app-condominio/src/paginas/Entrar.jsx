import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { ErroAPI, textoDoErro } from '../api.js';
import { useSessao } from '../sessao/useSessao.js';
import { useTitulo } from '../hooks/useTitulo.js';
import Fachada from '../componentes/Fachada.jsx';

const VAZIO = { email: '', password: '' };

// Página de login: formulário controlado ligado a POST /login
export default function Entrar() {
  const { utilizador, entrar, sessaoExpirada } = useSessao();
  const local = useLocation();
  const titulo = useTitulo('Entrar');

  const [campos, setCampos] = useState(VAZIO);
  const [erros, setErros] = useState({}); // erros 422 por campo: { email: ['…'] }
  const [erroGeral, setErroGeral] = useState(''); // ex.: 401 credenciais incorretas
  const [aEnviar, setAEnviar] = useState(false);

  // Com sessão (ou logo após entrar), volta à página que tinha pedido
  if (utilizador) return <Navigate to={local.state?.de ?? '/assembleias'} replace />;

  // Atualiza o campo pelo atributo name e apaga o erro desse campo
  function mudar(evento) {
    const { name, value } = evento.target;
    setCampos((atuais) => ({ ...atuais, [name]: value }));
    setErros((atuais) => ({ ...atuais, [name]: undefined }));
  }

  async function submeter(evento) {
    evento.preventDefault(); // impede o envio clássico (recarregar a página)
    setErroGeral('');
    setAEnviar(true); // desativa o botão: evita envios repetidos
    try {
      await entrar(campos.email, campos.password);
    } catch (erro) {
      if (erro instanceof ErroAPI && erro.status === 422) setErros(erro.dados.errors);
      else setErroGeral(textoDoErro(erro));
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <div className="entrar">
      {/* Painel de apresentação: decorativo no telemóvel, ao lado do formulário em ecrãs largos */}
      <div className="entrar__apresentacao">
        <Fachada className="entrar__fachada" acesas={['4-1', '3-0', '2-0', '2-1', '1-1']} />
        <p className="entrar__texto">Assembleias, votações e quotas do seu prédio, num só sítio.</p>
      </div>

      <section className="entrar__formulario" aria-labelledby="titulo-entrar">
        <h1 id="titulo-entrar" ref={titulo} tabIndex={-1}>
          Entrar
        </h1>
        <p className="entrar__ajuda">
          Use o email e a palavra-passe que recebeu da administração do condomínio.
        </p>

        {sessaoExpirada && (
          <p className="estado estado--aviso" role="status">
            A sua sessão expirou. Entre de novo para continuar.
          </p>
        )}

        {/* noValidate: a validação é feita pela API (422), com a mensagem junto ao campo */}
        <form className="formulario" onSubmit={submeter} noValidate>
          <div className="campo">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={campos.email}
              onChange={mudar}
              aria-invalid={Boolean(erros.email)}
              aria-describedby="erro-email"
            />
            <p id="erro-email" className="campo__erro">
              {erros.email?.[0]}
            </p>
          </div>

          <div className="campo">
            <label htmlFor="password">Palavra-passe</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={campos.password}
              onChange={mudar}
              aria-invalid={Boolean(erros.password)}
              aria-describedby="erro-password"
            />
            <p id="erro-password" className="campo__erro">
              {erros.password?.[0]}
            </p>
          </div>

          {erroGeral && (
            <p className="estado estado--erro" role="alert">
              {erroGeral}
            </p>
          )}

          <button type="submit" className="botao botao--principal" disabled={aEnviar}>
            {aEnviar ? 'A entrar…' : 'Entrar'}
          </button>
        </form>
      </section>
    </div>
  );
}

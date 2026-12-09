import { Link, NavLink, useNavigate } from 'react-router';
import { useSessao } from '../sessao/useSessao.js';

// Cabeçalho com a marca, a navegação e a sessão.
// Lê o utilizador do contexto (useSessao), sem precisar de props.
export default function Cabecalho() {
  const { utilizador, sair } = useSessao();
  const navegar = useNavigate();

  async function terminarSessao() {
    await sair();
    navegar('/entrar', { replace: true });
  }

  return (
    <header className="topo">
      <div className="contentor topo__interior">
        <Link to="/" className="marca">
          CondoGest
        </Link>

        <nav aria-label="Principal">
          <ul className="topo__menu">
            {utilizador ? (
              <>
                {/* NavLink acrescenta aria-current="page" ao link da página atual */}
                <li>
                  <NavLink to="/assembleias">Assembleias</NavLink>
                </li>
                <li className="topo__utilizador">
                  Olá, {utilizador.name}
                  {utilizador.role === 'admin' && <span className="etiqueta">Admin</span>}
                </li>
                <li>
                  <button type="button" className="botao botao--ligacao" onClick={terminarSessao}>
                    Sair
                  </button>
                </li>
              </>
            ) : (
              <li>
                <NavLink to="/entrar">Entrar</NavLink>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}

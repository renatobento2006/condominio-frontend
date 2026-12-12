import { Link, NavLink, useNavigate } from 'react-router';
import { useSessao } from '../sessao/useSessao.js';
import Fachada from './Fachada.jsx';
import Icone from './Icone.jsx';

// Cabeçalho com a marca, a navegação e a sessão.
// Lê o utilizador do contexto (useSessao), sem precisar de props.
export default function Cabecalho() {
  const { utilizador, eAdmin, sair } = useSessao();
  const navegar = useNavigate();

  async function terminarSessao() {
    await sair();
    navegar('/entrar', { replace: true });
  }

  return (
    <header className="topo">
      <div className="contentor topo__interior">
        <Link to="/" className="marca">
          <Fachada className="marca__fachada" />
          CondoGest
        </Link>

        {utilizador && (
          <nav className="topo__nav" aria-label="Principal">
            <ul className="topo__menu">
              {/* NavLink acrescenta aria-current="page" ao link da página atual */}
              <li>
                {/* end: sem ele, "/" ficava marcado como atual em todas as páginas */}
                <NavLink to="/" end>
                  <Icone nome="inicio" />
                  Início
                </NavLink>
              </li>
              <li>
                <NavLink to="/assembleias">
                  <Icone nome="assembleias" />
                  Assembleias
                </NavLink>
              </li>
              <li>
                <NavLink to="/fracoes">
                  <Icone nome="fracoes" />
                  Frações
                </NavLink>
              </li>
              <li>
                <NavLink to="/ocorrencias">
                  <Icone nome="ocorrencias" />
                  Ocorrências
                </NavLink>
              </li>
            </ul>
          </nav>
        )}

        {utilizador && (
          <div className="topo__sessao">
            <p className="topo__utilizador">
              {utilizador.name}
              {eAdmin && <span className="etiqueta etiqueta--admin">Administração</span>}
            </p>
            <button type="button" className="botao botao--discreto" onClick={terminarSessao}>
              <Icone nome="sair" />
              Sair
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

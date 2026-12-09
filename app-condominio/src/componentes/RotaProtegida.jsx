import { Link, Navigate, useLocation } from 'react-router';
import { useSessao } from '../sessao/useSessao.js';
import { useTitulo } from '../hooks/useTitulo.js';
import MensagemEstado from './MensagemEstado.jsx';

// Só mostra a página (children) a quem tem sessão; com soAdmin, só ao administrador.
// Atenção: isto é conforto para o utilizador, não segurança.
// Quem protege os dados é a API (401 sem token, 403 sem permissão).
export default function RotaProtegida({ children, soAdmin = false }) {
  const { utilizador, eAdmin, aVerificar } = useSessao();
  const local = useLocation();

  // Ainda não sabemos se o token guardado é válido: não redirecionar já
  if (aVerificar) return <MensagemEstado tipo="a-carregar" texto="A verificar a sessão…" />;

  // Sem sessão: vai para o login e lembra a página pedida (state.de).
  // replace: o botão Retroceder não volta a esta página protegida.
  if (!utilizador) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />;

  // Com sessão mas sem permissão: explica em vez de redirecionar em silêncio
  if (soAdmin && !eAdmin) return <SemPermissao />;

  return children;
}

// Componente à parte para poder usar o useTitulo (os hooks não podem estar dentro de um if)
function SemPermissao() {
  const titulo = useTitulo('Sem permissão');
  return (
    <section className="pagina" aria-labelledby="titulo-sem-permissao">
      <h1 id="titulo-sem-permissao" ref={titulo} tabIndex={-1}>
        Sem permissão
      </h1>
      <p>Esta página é só para a administração do condomínio.</p>
      <p>
        <Link to="/assembleias">Ver as assembleias</Link>
      </p>
    </section>
  );
}

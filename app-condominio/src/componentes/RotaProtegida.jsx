import { Navigate, useLocation } from 'react-router';
import { useSessao } from '../sessao/useSessao.js';
import MensagemEstado from './MensagemEstado.jsx';

// Só mostra a página (children) a quem tem sessão.
// Atenção: isto é conforto para o utilizador, não segurança.
// Quem protege os dados é a API (401 sem token, 403 sem permissão).
export default function RotaProtegida({ children }) {
  const { utilizador, aVerificar } = useSessao();
  const local = useLocation();

  // Ainda não sabemos se o token guardado é válido: não redirecionar já
  if (aVerificar) return <MensagemEstado tipo="a-carregar" texto="A verificar a sessão…" />;

  // Sem sessão: vai para o login e lembra a página pedida (state.de).
  // replace: o botão Retroceder não volta a esta página protegida.
  if (!utilizador) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />;

  return children;
}

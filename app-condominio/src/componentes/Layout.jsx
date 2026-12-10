import { Outlet } from 'react-router';
import Cabecalho from './Cabecalho.jsx';
import Rodape from './Rodape.jsx';
import { useSessao } from '../sessao/useSessao.js';

// Partes comuns a todas as páginas. A página da rota atual entra no <Outlet />.
// O Layout não é desmontado ao mudar de página: o seu estado mantém-se.
export default function Layout() {
  const { utilizador } = useSessao();

  // .app: grelha de 3 linhas (cabeçalho, conteúdo, rodapé). Uma classe em vez de estilizar
  // o #root do index.html, porque a folha de estilos só usa classes (S03).
  // .app--com-menu: com sessão iniciada há menu; em ecrãs largos ele passa para a lateral.
  // Sem sessão (página Entrar) o cabeçalho só tem a marca e fica em cima.
  return (
    <div className={utilizador ? 'app app--com-menu' : 'app'}>
      <a className="saltar" href="#conteudo">
        Saltar para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo" className="contentor conteudo">
        <Outlet />
      </main>
      <Rodape />
    </div>
  );
}

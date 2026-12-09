import { Outlet } from 'react-router';
import Cabecalho from './Cabecalho.jsx';
import Rodape from './Rodape.jsx';

// Partes comuns a todas as páginas. A página da rota atual entra no <Outlet />.
// O Layout não é desmontado ao mudar de página: o seu estado mantém-se.
export default function Layout() {
  return (
    <>
      <a className="saltar" href="#conteudo">
        Saltar para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo" className="contentor conteudo">
        <Outlet />
      </main>
      <Rodape />
    </>
  );
}

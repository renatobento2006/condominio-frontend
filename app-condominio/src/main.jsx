import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
// Letra Atkinson Hyperlegible, guardada no próprio projeto (sem pedidos ao Google Fonts)
import '@fontsource-variable/atkinson-hyperlegible-next';
import './index.css';
import SessaoProvider from './sessao/SessaoProvider.jsx';
import Layout from './componentes/Layout.jsx';
import RotaProtegida from './componentes/RotaProtegida.jsx';
import Entrar from './paginas/Entrar.jsx';
import Painel from './paginas/Painel.jsx';
import Assembleias from './paginas/Assembleias.jsx';
import DetalheAssembleia from './paginas/DetalheAssembleia.jsx';
import NovaAssembleia from './paginas/NovaAssembleia.jsx';
import Fracoes from './paginas/Fracoes.jsx';
import DetalheFracao from './paginas/DetalheFracao.jsx';
import NovoProprietario from './paginas/NovoProprietario.jsx';
import LancarQuotas from './paginas/LancarQuotas.jsx';
import Ocorrencias from './paginas/Ocorrencias.jsx';
import NovaOcorrencia from './paginas/NovaOcorrencia.jsx';
import NaoEncontrado from './paginas/NaoEncontrado.jsx';

// Tabela de rotas da SPA: as filhas aparecem dentro do <Outlet /> do Layout
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        // Página inicial: o painel com o resumo (antes, "/" saltava logo para as assembleias)
        index: true,
        element: (
          <RotaProtegida>
            <Painel />
          </RotaProtegida>
        ),
      },
      { path: 'entrar', element: <Entrar /> },
      {
        path: 'assembleias',
        element: (
          <RotaProtegida>
            <Assembleias />
          </RotaProtegida>
        ),
      },
      {
        // Rota fixa: o router prefere-a a 'assembleias/:id' (senão "nova" seria um id)
        path: 'assembleias/nova',
        element: (
          <RotaProtegida soAdmin>
            <NovaAssembleia />
          </RotaProtegida>
        ),
      },
      {
        path: 'assembleias/:id',
        element: (
          <RotaProtegida>
            <DetalheAssembleia />
          </RotaProtegida>
        ),
      },
      {
        path: 'fracoes',
        element: (
          <RotaProtegida>
            <Fracoes />
          </RotaProtegida>
        ),
      },
      {
        // Fica dentro de "fracoes" para o menu continuar marcado em "Frações"
        path: 'fracoes/novo-proprietario',
        element: (
          <RotaProtegida soAdmin>
            <NovoProprietario />
          </RotaProtegida>
        ),
      },
      {
        path: 'fracoes/lancar-quotas',
        element: (
          <RotaProtegida soAdmin>
            <LancarQuotas />
          </RotaProtegida>
        ),
      },
      {
        path: 'fracoes/:id',
        element: (
          <RotaProtegida>
            <DetalheFracao />
          </RotaProtegida>
        ),
      },
      {
        path: 'ocorrencias',
        element: (
          <RotaProtegida>
            <Ocorrencias />
          </RotaProtegida>
        ),
      },
      {
        path: 'ocorrencias/nova',
        element: (
          <RotaProtegida>
            <NovaOcorrencia />
          </RotaProtegida>
        ),
      },
      { path: '*', element: <NaoEncontrado /> },
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* A sessão envolve o router: todas as páginas leem o utilizador com useSessao() */}
    <SessaoProvider>
      <RouterProvider router={router} />
    </SessaoProvider>
  </StrictMode>,
);

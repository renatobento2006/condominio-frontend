import { Link } from 'react-router';
import { useTitulo } from '../hooks/useTitulo.js';

// Rota "*": qualquer endereço que não corresponda a outra rota
export default function NaoEncontrado() {
  const titulo = useTitulo('Página não encontrada');

  return (
    <section aria-labelledby="titulo-404">
      <h1 id="titulo-404" ref={titulo} tabIndex={-1}>
        Página não encontrada
      </h1>
      <p>O endereço que abriu não existe.</p>
      <p>
        <Link to="/">Voltar ao início</Link>
      </p>
    </section>
  );
}

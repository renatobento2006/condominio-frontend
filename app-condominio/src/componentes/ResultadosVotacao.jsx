import Fachada from './Fachada.jsx';

const SENTIDOS = [
  { chave: 'favor', texto: 'A favor' },
  { chave: 'contra', texto: 'Contra' },
  { chave: 'abstencao', texto: 'Abstenção' },
];

// Converte a lista de frações da API em janelas da fachada.
// Em cada andar, as frações vêm ordenadas (Esq antes de Dto): a posição é a porta.
function desenhoDoPredio(fracoes) {
  const porAndar = {};
  for (const fracao of fracoes) {
    porAndar[fracao.floor] = [...(porAndar[fracao.floor] ?? []), fracao];
  }
  const andares = Math.max(...fracoes.map((f) => f.floor));
  const portas = Math.max(...Object.values(porAndar).map((lista) => lista.length));
  const acesas = Object.values(porAndar).flatMap((lista) =>
    lista.flatMap((fracao, porta) => (fracao.voted ? [fracao.floor + '-' + porta] : [])),
  );
  return { andares, portas, acesas };
}

// Componente reutilizável: resultados de GET /assemblies/{id}/results.
// A fachada é decorativa; toda a informação está também em texto.
export default function ResultadosVotacao({ resultados }) {
  const quorum = resultados.quorum_validation;
  const votos = quorum.total_votes_registered;
  const total = quorum.total_apartments_in_condo;
  const faltam = quorum.quorum_required - votos;
  const predio = desenhoDoPredio(resultados.fractions);

  return (
    <div className="resultados">
      <div className="resultados__presencas">
        <Fachada className="resultados__fachada" {...predio} />
        <p className="resultados__texto">
          <strong className="contagem__numero">{votos}</strong> de {total} frações votaram.
          <span className="resultados__legenda">Cada janela acesa é uma fração que já votou.</span>
        </p>
      </div>

      <p className={quorum.quorum_achieved ? 'quorum quorum--atingido' : 'quorum'}>
        {quorum.quorum_achieved
          ? 'Quórum atingido: a votação é válida.'
          : `Quórum: são precisos ${quorum.quorum_required} votos. ${
              faltam === 1 ? 'Falta 1.' : `Faltam ${faltam}.`
            }`}
      </p>

      <dl className="sentidos">
        {SENTIDOS.map(({ chave, texto }) => {
          const n = resultados.results[chave];
          const percentagem = votos > 0 ? Math.round((n / votos) * 100) : 0;
          return (
            <div key={chave} className="sentidos__linha">
              <dt>{texto}</dt>
              <dd>
                {n} {n === 1 ? 'voto' : 'votos'}
              </dd>
              {/* Barra só visual (o número já está no texto ao lado) */}
              <span className="sentidos__barra" aria-hidden="true">
                <span style={{ width: percentagem + '%' }} />
              </span>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

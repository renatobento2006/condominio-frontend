// Converte a lista de frações dos resultados (GET /assemblies/{id}/results) nas props da <Fachada>.
// Em cada andar, as frações vêm ordenadas (Esq antes de Dto): a posição é a porta.
// Usado nos resultados da votação e no cartão da próxima assembleia do painel.
export function desenhoDoPredio(fracoes) {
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

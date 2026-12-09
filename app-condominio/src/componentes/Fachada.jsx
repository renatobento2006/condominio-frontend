// Componente reutilizável: a fachada do prédio, desenhada em SVG.
// Cada janela é uma fração (andar × porta). É a imagem de marca da app:
// pequena no cabeçalho e grande na página de entrada.
//   andares, portas → tamanho do prédio (o do seeder tem 4 andares × 2 portas)
//   acesas          → janelas iluminadas, no formato 'andar-porta' (ex.: '1-0' = 1.º Esq)
// É decorativa (aria-hidden): a informação está sempre também em texto.
const LARGURA_JANELA = 16;
const ALTURA_JANELA = 18;
const PASSO_X = 32; // distância entre janelas, na horizontal
const PASSO_Y = 30; // altura de cada andar

export default function Fachada({ andares = 4, portas = 2, acesas = [], className = '' }) {
  const largura = portas * PASSO_X + 16;
  const altura = 18 + andares * PASSO_Y + 28; // cornija + andares + rés-do-chão

  const janelas = [];
  for (let linha = 0; linha < andares; linha++) {
    const andar = andares - linha; // a primeira linha desenhada é o último andar
    for (let porta = 0; porta < portas; porta++) {
      const chave = andar + '-' + porta;
      janelas.push(
        <rect
          key={chave}
          className={
            acesas.includes(chave) ? 'fachada__janela fachada__janela--acesa' : 'fachada__janela'
          }
          x={16 + porta * PASSO_X}
          y={18 + linha * PASSO_Y}
          width={LARGURA_JANELA}
          height={ALTURA_JANELA}
          rx="1.5"
        />,
      );
    }
  }

  return (
    <svg
      className={'fachada ' + className}
      viewBox={`0 0 ${largura} ${altura}`}
      aria-hidden="true"
      focusable="false"
    >
      <rect className="fachada__corpo" x="8" y="10" width={largura - 16} height={altura - 10} />
      <rect className="fachada__cornija" x="4" y="4" width={largura - 8} height="7" rx="1" />
      {janelas}
      {/* Porta da entrada em arco: sobe, faz meia-volta e desce */}
      <path
        className="fachada__porta"
        d={`M${largura / 2 - 8} ${altura} V${altura - 16} a8 8 0 0 1 16 0 V${altura} Z`}
      />
    </svg>
  );
}

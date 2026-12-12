// Componente reutilizável: ícones de linha desenhados em SVG, sem bibliotecas.
// Cada ícone é uma lista de traços (atributo "d" de um <path>) numa grelha de 24 × 24.
// São decorativos (aria-hidden): o texto ao lado é que diz o que é.
// A cor vem do texto (currentColor) e o tamanho da letra (1.25em, no CSS .icone).
const CAMINHOS = {
  // casa: telhado, paredes e porta
  inicio: ['M3 11l9-7 9 7', 'M5 10v10h14V10', 'M10 20v-5h4v5'],
  // calendário: folha, linha do mês e as duas argolas
  assembleias: [
    'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
    'M3 10h18',
    'M8 3v4',
    'M16 3v4',
  ],
  // prédio: corpo, janelas e porta (como a fachada da marca)
  fracoes: [
    'M6 3h12a1 1 0 0 1 1 1v17H5V4a1 1 0 0 1 1-1z',
    'M9 7h2',
    'M13 7h2',
    'M9 11h2',
    'M13 11h2',
    'M10 21v-4h4v4',
  ],
  // carteira: corpo, aba e o fecho
  saldo: [
    'M5 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',
    'M3 10h18',
    'M15 15h3',
  ],
  // moeda com o símbolo do euro
  quotas: [
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z',
    'M15 9.5a3.5 3.5 0 1 0 0 5',
    'M8 11h5',
    'M8 13h5',
  ],
  // urna: caixa e o boletim a entrar
  votacao: ['M4 12h16v8H4z', 'M8 12V5h8v7', 'M10 8h4'],
  // lista com pontos (ordem de trabalhos)
  ordem: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  // triângulo de aviso com o ponto de exclamação
  ocorrencias: ['M12 4l9 16H3z', 'M12 10v4', 'M12 17h.01'],
  // porta aberta com uma seta a sair
  sair: ['M10 4H5v16h5', 'M14 8l4 4-4 4', 'M18 12H9'],
};

export default function Icone({ nome, className = '' }) {
  return (
    <svg
      className={'icone ' + className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {CAMINHOS[nome].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

// Componente reutilizável: etiqueta do estado de uma assembleia ou de uma ocorrência.
// A API devolve o estado em inglês; aqui traduz-se para quem usa a página.
// A cor ajuda, mas o texto é que transmite a informação (nunca só a cor).
const TEXTOS = {
  open: 'Aberta',
  closed: 'Encerrada', // assembleias
  in_progress: 'Em resolução', // ocorrências
  resolved: 'Resolvida',
};

export default function EtiquetaEstado({ estado }) {
  return <span className={'etiqueta etiqueta--' + estado}>{TEXTOS[estado] ?? estado}</span>;
}

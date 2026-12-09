// Componente reutilizável: etiqueta do estado de uma assembleia.
// A API devolve 'open' ou 'closed'; aqui traduz-se para quem usa a página.
// A cor ajuda, mas o texto é que transmite a informação (nunca só a cor).
const TEXTOS = {
  open: 'Aberta',
  closed: 'Encerrada',
};

export default function EtiquetaEstado({ estado }) {
  return <span className={'etiqueta etiqueta--' + estado}>{TEXTOS[estado] ?? estado}</span>;
}

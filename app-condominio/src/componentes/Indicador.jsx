import { Link } from 'react-router';

// Componente reutilizável: um número importante do painel (ex.: "Em dívida: 45,00 €").
//   rotulo   → o que o número mede
//   valor    → o número em si, grande
//   detalhe  → uma frase que explica o número
//   tom      → 'alerta' (latão: pede atenção) ou 'ok' (azulejo); sem tom fica neutro.
//              A cor só reforça: o texto do detalhe diz sempre se está bem ou não.
//   proporcao → opcional, de 0 a 1: desenha uma barra (ex.: frações com quotas em dia)
//   ligacao  → opcional, { para, texto }: link para a página onde se trata do assunto
export default function Indicador({ rotulo, valor, detalhe, tom, proporcao, ligacao }) {
  return (
    <article className={'indicador' + (tom ? ' indicador--' + tom : '')}>
      <h3 className="indicador__rotulo">{rotulo}</h3>
      <p className="indicador__valor">{valor}</p>
      {proporcao !== undefined && (
        // Barra só visual: a mesma informação está no valor e no detalhe
        <span className="indicador__barra" aria-hidden="true">
          <span style={{ width: Math.round(proporcao * 100) + '%' }} />
        </span>
      )}
      <p className="indicador__detalhe">{detalhe}</p>
      {ligacao && (
        <Link to={ligacao.para} className="indicador__ligacao">
          {ligacao.texto}
        </Link>
      )}
    </article>
  );
}

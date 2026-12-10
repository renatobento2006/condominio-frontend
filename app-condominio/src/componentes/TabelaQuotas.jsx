import { formatarEuros, nomeDoMes } from '../utils/formatarMoeda.js';

// Estado de uma quota em texto (a API só diz 'paid' ou 'pending')
function estadoDaQuota(quota) {
  if (quota.status === 'paid') return { texto: 'Paga', classe: 'etiqueta--paga' };
  if (Number(quota.amount_paid) > 0)
    return { texto: 'Paga em parte', classe: 'etiqueta--pendente' };
  return { texto: 'Por pagar', classe: 'etiqueta--em-falta' };
}

// Histórico de quotas de uma fração, numa <table> (são dados tabulares: S02).
//   aoEscolherPagar → chamada com a quota quando se carrega em "Pagar"
export default function TabelaQuotas({ quotas, aoEscolherPagar }) {
  return (
    // Em ecrãs estreitos a tabela desliza na horizontal dentro desta região.
    // tabIndex=0: quem usa teclado consegue focá-la e deslizar com as setas.
    <div className="tabela" role="region" aria-labelledby="titulo-quotas" tabIndex={0}>
      <table>
        <caption className="sr-only">Quotas da fração, da mais recente para a mais antiga</caption>
        <thead>
          <tr>
            <th scope="col">Mês</th>
            <th scope="col" className="tabela__numero">
              Valor
            </th>
            <th scope="col" className="tabela__numero">
              Pago
            </th>
            <th scope="col" className="tabela__numero">
              Em falta
            </th>
            <th scope="col">Estado</th>
            <th scope="col">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {quotas.map((quota) => {
            const estado = estadoDaQuota(quota);
            const mes = nomeDoMes(quota.year, quota.month);
            return (
              <tr key={quota.id}>
                {/* th scope="row": o leitor de ecrã diz o mês ao ler cada célula da linha */}
                <th scope="row">{mes}</th>
                <td className="tabela__numero">{formatarEuros(quota.value)}</td>
                <td className="tabela__numero">{formatarEuros(quota.amount_paid)}</td>
                <td className="tabela__numero">{formatarEuros(quota.debt)}</td>
                <td>
                  <span className={'etiqueta ' + estado.classe}>{estado.texto}</span>
                </td>
                <td>
                  {quota.status !== 'paid' && (
                    <button
                      type="button"
                      className="botao botao--pequeno"
                      onClick={() => aoEscolherPagar(quota)}
                    >
                      Pagar<span className="sr-only"> a quota de {mes}</span>
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

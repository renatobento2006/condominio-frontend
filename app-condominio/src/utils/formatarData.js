// A API envia datas como "2026-12-18 19:00:00".
// Troca-se o espaço por "T" para o JavaScript as ler de forma fiável.
function lerData(valor) {
  return new Date(valor.replace(' ', 'T'));
}

// "18 de dezembro de 2026, 19:00"
export function formatarData(valor) {
  if (!valor) return '';
  return lerData(valor).toLocaleString('pt-PT', { dateStyle: 'long', timeStyle: 'short' });
}

// Partes soltas para a "folha" de data da lista: { dia: '18', mes: 'dez', ano: '2026', hora: '19:00' }
export function partesDaData(valor) {
  const data = lerData(valor);
  return {
    dia: data.toLocaleDateString('pt-PT', { day: 'numeric' }),
    mes: data.toLocaleDateString('pt-PT', { month: 'short' }).replace('.', ''),
    ano: String(data.getFullYear()),
    hora: data.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
  };
}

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

// Só o dia: "12 de dezembro de 2026"
export function formatarDia(valor) {
  return lerData(valor).toLocaleDateString('pt-PT', { dateStyle: 'long' });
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

// Quantos dias faltam para uma data, em texto: "hoje", "amanhã", "daqui a 8 dias".
// Conta dias de calendário (meia-noite a meia-noite), não períodos de 24 horas.
export function diasAte(valor) {
  const dia = lerData(valor);
  dia.setHours(0, 0, 0, 0);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const dias = Math.round((dia - hoje) / 86400000); // 86 400 000 ms = 1 dia
  if (dias === 0) return 'hoje';
  if (dias === 1) return 'amanhã';
  if (dias > 1) return 'daqui a ' + dias + ' dias';
  return dias === -1 ? 'ontem' : 'há ' + -dias + ' dias';
}

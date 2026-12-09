// A API envia datas como "2026-12-18 19:00:00".
// Troca-se o espaço por "T" para o JavaScript as ler de forma fiável.
export function formatarData(valor) {
  if (!valor) return '';
  const data = new Date(valor.replace(' ', 'T'));
  return data.toLocaleString('pt-PT', { dateStyle: 'long', timeStyle: 'short' });
}

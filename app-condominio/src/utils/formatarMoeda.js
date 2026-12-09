// A API envia os valores como texto ("45.00"), para não perder cêntimos em floats.
// Aqui passam a número só para os mostrar no formato português: "45,00 €".
export function formatarEuros(valor) {
  return Number(valor).toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' });
}

// Mês de uma quota: (2026, 12) → "dezembro de 2026".
// No JavaScript os meses começam em 0, por isso mes - 1.
export function nomeDoMes(ano, mes) {
  return new Date(ano, mes - 1).toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' });
}

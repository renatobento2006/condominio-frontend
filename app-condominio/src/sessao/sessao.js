// Guarda o token no localStorage (sobrevive a recarregar a página).
// O prefixo "condogest." evita colisões com outros projetos no mesmo endereço.
// A password nunca se guarda: usa-se uma vez, no login.
const CHAVE_TOKEN = 'condogest.token';

export function obterToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

// guardarToken(null) apaga o token (terminar sessão)
export function guardarToken(token) {
  if (token) localStorage.setItem(CHAVE_TOKEN, token);
  else localStorage.removeItem(CHAVE_TOKEN);
}

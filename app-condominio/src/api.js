// =========================================================
// api.js — a única porta de entrada para a API Laravel
// Nenhum outro ficheiro conhece o endereço da API nem o cabeçalho Authorization.
// =========================================================
import { obterToken, guardarToken } from './sessao/sessao.js';

// Endereço definido no .env (VITE_API_URL). É público: fica escrito no build.
const API = import.meta.env.VITE_API_URL;

// Erro de um pedido à API, com o código de estado e os dados da resposta
export class ErroAPI extends Error {
  constructor(status, dados) {
    super((dados && dados.message) || 'Erro ' + status);
    this.name = 'ErroAPI';
    this.status = status;
    this.dados = dados; // num 422: dados.errors = { campo: ['mensagem', …] }
  }
}

// O api.js não conhece o React. O SessaoProvider regista aqui a função a chamar
// quando um pedido com token recebe 401 (token expirado ou apagado no servidor).
let aoExpirar = null;
export function definirAoExpirar(funcao) {
  aoExpirar = funcao;
}

// Faz um pedido à API: junta o token, envia JSON, lê a resposta e lança ErroAPI se não for ok
export async function pedido(caminho, opcoes = {}) {
  const cabecalhos = { Accept: 'application/json' };
  if (opcoes.corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';

  const token = obterToken();
  if (token) cabecalhos.Authorization = 'Bearer ' + token;

  const resposta = await fetch(API + caminho, {
    method: opcoes.metodo || 'GET',
    headers: cabecalhos,
    body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
    signal: opcoes.sinal, // AbortController: permite cancelar o pedido
  });

  // 204 = sucesso sem corpo (ex.: logout): chamar json() dava SyntaxError
  const dados = resposta.status === 204 ? null : await resposta.json();

  if (!resposta.ok) {
    if (resposta.status === 401 && token) {
      guardarToken(null);
      if (aoExpirar) aoExpirar();
    }
    throw new ErroAPI(resposta.status, dados);
  }

  return dados;
}

// Texto de um erro para mostrar a quem usa a página.
// ErroAPI = o servidor respondeu (usa a mensagem dele); outro erro = não houve resposta.
export function textoDoErro(erro) {
  if (erro instanceof ErroAPI) return erro.message;
  return 'Sem ligação ao servidor. Tente novamente dentro de momentos.';
}

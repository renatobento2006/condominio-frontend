import { useEffect, useState } from 'react';
import { pedido, definirAoExpirar } from '../api.js';
import { obterToken, guardarToken } from './sessao.js';
import { SessaoContext } from './contexto.js';

// Fornece a sessão a toda a aplicação (ver main.jsx)
export default function SessaoProvider({ children }) {
  const [utilizador, setUtilizador] = useState(null);
  // Se há token guardado, ainda não sabemos se é válido: "A verificar a sessão…"
  const [aVerificar, setAVerificar] = useState(() => obterToken() !== null);
  const [sessaoExpirada, setSessaoExpirada] = useState(false);

  // Regista no api.js o que fazer quando um pedido com token recebe 401
  useEffect(() => {
    definirAoExpirar(() => {
      setUtilizador(null);
      setSessaoExpirada(true);
    });
    return () => definirAoExpirar(null);
  }, []);

  // Ao abrir a aplicação, confirma o token guardado com GET /user
  useEffect(() => {
    if (!obterToken()) return;
    const controlador = new AbortController();

    pedido('/user', { sinal: controlador.signal })
      .then((resposta) => setUtilizador(resposta.data))
      .catch((erro) => {
        // 401: o pedido() já apagou o token. Sem ligação: também terminamos a sessão.
        if (erro.name !== 'AbortError') guardarToken(null);
      })
      .finally(() => {
        if (!controlador.signal.aborted) setAVerificar(false);
      });

    return () => controlador.abort();
  }, []);

  async function entrar(email, password) {
    const resposta = await pedido('/login', { metodo: 'POST', corpo: { email, password } });
    guardarToken(resposta.token);
    setUtilizador(resposta.user);
    setSessaoExpirada(false);
  }

  async function sair() {
    try {
      await pedido('/logout', { metodo: 'POST' }); // invalida o token no servidor (204)
    } catch {
      // Sem rede ou token já inválido: a sessão termina no browser na mesma
    }
    guardarToken(null);
    setUtilizador(null);
  }

  const valor = {
    utilizador,
    eAdmin: utilizador?.role === 'admin', // valor derivado: não é estado
    aVerificar,
    sessaoExpirada,
    entrar,
    sair,
  };

  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>;
}

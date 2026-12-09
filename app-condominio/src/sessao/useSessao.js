import { useContext } from 'react';
import { SessaoContext } from './contexto.js';

// Lê a sessão: { utilizador, aVerificar, sessaoExpirada, entrar, sair }
export function useSessao() {
  const valor = useContext(SessaoContext);
  if (!valor) throw new Error('useSessao tem de ser usado dentro do SessaoProvider');
  return valor;
}

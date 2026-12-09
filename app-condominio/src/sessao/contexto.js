import { createContext } from 'react';

// Contexto da sessão: partilha o utilizador com todos os componentes,
// sem ter de o passar por props em cada nível (prop drilling).
// O valor por omissão (null) é o que recebe um componente fora do SessaoProvider.
export const SessaoContext = createContext(null);

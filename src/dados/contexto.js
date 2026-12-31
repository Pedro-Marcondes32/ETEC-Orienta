import { createContext, useContext } from 'react';

export const DadosContext = createContext(null);

export function useDados() {
  const contexto = useContext(DadosContext);
  if (!contexto) throw new Error('useDados precisa do DadosProvider');
  return contexto;
}

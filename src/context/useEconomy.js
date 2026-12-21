import { createContext, useContext } from 'react';

export const EconomyContext = createContext(null);

export const useEconomy = () => {
  const ctx = useContext(EconomyContext);
  if (!ctx) {
    throw new Error('useEconomy must be used within an EconomyProvider');
  }
  return ctx;
};

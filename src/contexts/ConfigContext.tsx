import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { POOL_CONFIG } from '../config/poolConfig';
import type { Token } from '../types/token';
import type { Pool } from '../types/pool';

interface ConfigContextType {
  network: string;
  rpcUrl: string;
  programId: string;
  tokens: Token[];
  pools: Pool[];
  getTokenByMint: (mint: string) => Token | undefined;
  getPoolsByPair: (tokenA: string, tokenB: string) => Pool[];
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

interface ConfigProviderProps {
  children: ReactNode;
}

export function ConfigProvider({ children }: ConfigProviderProps) {
  const getTokenByMint = (mint: string): Token | undefined => {
    return POOL_CONFIG.tokens.find((token) => token.mint === mint);
  };

  const getPoolsByPair = (tokenA: string, tokenB: string): Pool[] => {
    return POOL_CONFIG.pools.filter(
      (pool) =>
        (pool.tokenA === tokenA && pool.tokenB === tokenB) ||
        (pool.tokenA === tokenB && pool.tokenB === tokenA)
    );
  };

  const value: ConfigContextType = {
    network: POOL_CONFIG.network,
    rpcUrl: POOL_CONFIG.rpcUrl,
    programId: POOL_CONFIG.programId,
    tokens: POOL_CONFIG.tokens,
    pools: POOL_CONFIG.pools,
    getTokenByMint,
    getPoolsByPair,
  };

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useConfig(): ConfigContextType {
  const context = useContext(ConfigContext);
  if (context === undefined) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
}

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { Connection } from '@solana/web3.js';
import { PoolService } from '../services/poolService';
import { useConfig } from './ConfigContext';
import type { Pool, PoolWithMetadata } from '../types/pool';
import BigNumber from 'bignumber.js';

interface PoolContextType {
  pools: PoolWithMetadata[];
  loading: boolean;
  error: string | null;
  refreshPools: () => Promise<void>;
  getOptimalPool: (tokenA: string, tokenB: string, amount: string) => Pool | null;
}

const PoolContext = createContext<PoolContextType | undefined>(undefined);

interface PoolProviderProps {
  children: ReactNode;
}

export function PoolProvider({ children }: PoolProviderProps) {
  const config = useConfig();
  const [pools, setPools] = useState<PoolWithMetadata[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [poolService] = useState(() => new PoolService(new Connection(config.rpcUrl)));

  const refreshPools = useCallback(async () => {
    try {
      setError(null);
      const poolsData = await poolService.fetchPoolsData(config.pools);
      setPools(poolsData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch pool data';
      setError(errorMessage);
      console.error('Error refreshing pools:', err);
    } finally {
      setLoading(false);
    }
  }, [poolService, config.pools]);

  // Initial fetch
  useEffect(() => {
    refreshPools();
  }, [refreshPools]);

  // Auto-refresh every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refreshPools();
    }, 10000);

    return () => clearInterval(interval);
  }, [refreshPools]);

  /**
   * Get the optimal pool for a swap based on liquidity
   * Selects the pool with the highest liquidity for the input token
   */
  const getOptimalPool = useCallback(
    (tokenA: string, tokenB: string, _amount: string): Pool | null => {
      // Filter pools that match the token pair
      const matchingPools = pools.filter(
        (pool) =>
          (pool.tokenA === tokenA && pool.tokenB === tokenB) ||
          (pool.tokenA === tokenB && pool.tokenB === tokenA)
      );

      if (matchingPools.length === 0) {
        return null;
      }

      // Find pool with highest liquidity for the input token
      let optimalPool: PoolWithMetadata | null = null;
      let maxLiquidity = new BigNumber(0);

      for (const pool of matchingPools) {
        // Determine which reserve corresponds to the input token
        const inputReserve = pool.tokenA === tokenA ? pool.liquidityA : pool.liquidityB;
        const liquidityBN = new BigNumber(inputReserve);

        if (liquidityBN.isGreaterThan(maxLiquidity)) {
          maxLiquidity = liquidityBN;
          optimalPool = pool;
        }
      }

      return optimalPool;
    },
    [pools]
  );

  const value: PoolContextType = {
    pools,
    loading,
    error,
    refreshPools,
    getOptimalPool,
  };

  return <PoolContext.Provider value={value}>{children}</PoolContext.Provider>;
}

export function usePool(): PoolContextType {
  const context = useContext(PoolContext);
  if (context === undefined) {
    throw new Error('usePool must be used within a PoolProvider');
  }
  return context;
}

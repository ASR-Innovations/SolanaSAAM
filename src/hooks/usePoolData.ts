import { useMemo, useState } from 'react';
import { usePool } from '../contexts/PoolContext';
import type { PoolWithMetadata } from '../types/pool';

export type SortOption = 'tvl' | 'liquidity' | 'shard' | 'pair';
export type SortDirection = 'asc' | 'desc';

interface UsePoolDataOptions {
  tokenPairFilter?: string; // e.g., "USDC/SOL"
  sortBy?: SortOption;
  sortDirection?: SortDirection;
}

interface UsePoolDataReturn {
  pools: PoolWithMetadata[];
  loading: boolean;
  error: string | null;
  sortBy: SortOption;
  sortDirection: SortDirection;
  setSortBy: (option: SortOption) => void;
  setSortDirection: (direction: SortDirection) => void;
  toggleSortDirection: () => void;
  groupedPools: Map<string, PoolWithMetadata[]>;
  tokenPairs: string[];
}

/**
 * Custom hook for managing pool data with filtering and sorting
 */
export function usePoolData(options: UsePoolDataOptions = {}): UsePoolDataReturn {
  const { pools: allPools, loading, error } = usePool();
  const [sortBy, setSortBy] = useState<SortOption>(options.sortBy || 'tvl');
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    options.sortDirection || 'desc'
  );

  // Filter pools by token pair if specified
  const filteredPools = useMemo(() => {
    if (!options.tokenPairFilter) {
      return allPools;
    }

    return allPools.filter((pool) => {
      const pair = `${pool.tokenASymbol}/${pool.tokenBSymbol}`;
      const reversePair = `${pool.tokenBSymbol}/${pool.tokenASymbol}`;
      return pair === options.tokenPairFilter || reversePair === options.tokenPairFilter;
    });
  }, [allPools, options.tokenPairFilter]);

  // Sort pools based on selected criteria
  const sortedPools = useMemo(() => {
    const sorted = [...filteredPools];

    sorted.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'tvl':
          comparison = a.tvlUsd - b.tvlUsd;
          break;
        case 'liquidity':
          // Sort by liquidity of first token
          comparison = parseFloat(a.liquidityA) - parseFloat(b.liquidityA);
          break;
        case 'shard':
          comparison = a.shardNumber - b.shardNumber;
          break;
        case 'pair':
          comparison = `${a.tokenASymbol}/${a.tokenBSymbol}`.localeCompare(
            `${b.tokenASymbol}/${b.tokenBSymbol}`
          );
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [filteredPools, sortBy, sortDirection]);

  // Group pools by token pair
  const groupedPools = useMemo(() => {
    const groups = new Map<string, PoolWithMetadata[]>();

    for (const pool of sortedPools) {
      const pair = `${pool.tokenASymbol}/${pool.tokenBSymbol}`;
      
      if (!groups.has(pair)) {
        groups.set(pair, []);
      }
      
      groups.get(pair)!.push(pool);
    }

    // Sort pools within each group by shard number
    for (const [, pools] of groups) {
      pools.sort((a, b) => a.shardNumber - b.shardNumber);
    }

    return groups;
  }, [sortedPools]);

  // Get unique token pairs
  const tokenPairs = useMemo(() => {
    return Array.from(groupedPools.keys()).sort();
  }, [groupedPools]);

  const toggleSortDirection = () => {
    setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  return {
    pools: sortedPools,
    loading,
    error,
    sortBy,
    sortDirection,
    setSortBy,
    setSortDirection,
    toggleSortDirection,
    groupedPools,
    tokenPairs,
  };
}

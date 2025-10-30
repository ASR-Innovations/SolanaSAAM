import React, { useState } from 'react';
import { PoolCard } from './PoolCard';
import { PoolDetails } from './PoolDetails';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorMessage } from '../common/ErrorMessage';
import { usePoolData, type SortOption } from '../../hooks/usePoolData';
import type { PoolWithMetadata } from '../../types/pool';
import { ArrowUpDown, Filter } from 'lucide-react';

interface PoolListProps {
  onSwap?: (pool: PoolWithMetadata) => void;
  onAddLiquidity?: (pool: PoolWithMetadata) => void;
}

export const PoolList: React.FC<PoolListProps> = ({ onSwap, onAddLiquidity }) => {
  const {
    groupedPools,
    tokenPairs,
    loading,
    error,
    sortBy,
    sortDirection,
    setSortBy,
    toggleSortDirection,
  } = usePoolData();

  const [selectedPool, setSelectedPool] = useState<PoolWithMetadata | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedPairFilter, setSelectedPairFilter] = useState<string>('all');

  const handlePoolClick = (pool: PoolWithMetadata) => {
    setSelectedPool(pool);
    setIsDetailsOpen(true);
  };

  const handleDetailsClose = () => {
    setIsDetailsOpen(false);
    setSelectedPool(null);
  };

  const handleSwap = () => {
    if (selectedPool && onSwap) {
      onSwap(selectedPool);
      handleDetailsClose();
    }
  };

  const handleAddLiquidity = () => {
    if (selectedPool && onAddLiquidity) {
      onAddLiquidity(selectedPool);
      handleDetailsClose();
    }
  };

  // Filter grouped pools based on selected pair
  const filteredGroupedPools = React.useMemo(() => {
    if (selectedPairFilter === 'all') {
      return groupedPools;
    }
    
    const filtered = new Map<string, PoolWithMetadata[]>();
    if (groupedPools.has(selectedPairFilter)) {
      filtered.set(selectedPairFilter, groupedPools.get(selectedPairFilter)!);
    }
    return filtered;
  }, [groupedPools, selectedPairFilter]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorMessage message={error} />
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters and Sorting */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Token Pair Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-500" />
          <select
            value={selectedPairFilter}
            onChange={(e) => setSelectedPairFilter(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Pairs</option>
            {tokenPairs.map((pair) => (
              <option key={pair} value={pair}>
                {pair}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Options */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="tvl">TVL</option>
            <option value="liquidity">Liquidity</option>
            <option value="shard">Shard Number</option>
            <option value="pair">Token Pair</option>
          </select>
          <button
            onClick={toggleSortDirection}
            className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            title={`Sort ${sortDirection === 'asc' ? 'Ascending' : 'Descending'}`}
          >
            <ArrowUpDown className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Pool Groups */}
      {filteredGroupedPools.size === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No pools found</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Array.from(filteredGroupedPools.entries()).map(([pair, pools]) => (
            <div key={pair} className="space-y-4">
              {/* Pair Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">{pair}</h2>
                <span className="text-sm text-gray-500">
                  {pools.length} {pools.length === 1 ? 'Shard' : 'Shards'}
                </span>
              </div>

              {/* Pool Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pools.map((pool) => (
                  <PoolCard
                    key={pool.poolAddress}
                    pool={pool}
                    onClick={() => handlePoolClick(pool)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pool Details Modal */}
      <PoolDetails
        pool={selectedPool}
        isOpen={isDetailsOpen}
        onClose={handleDetailsClose}
        onSwap={onSwap ? handleSwap : undefined}
        onAddLiquidity={onAddLiquidity ? handleAddLiquidity : undefined}
      />
    </div>
  );
};

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PoolList } from '../components/pools/PoolList';
import { usePool } from '../contexts/PoolContext';
import { formatUSD } from '../utils/formatting';
import type { PoolWithMetadata } from '../types/pool';
import { Droplets, TrendingUp, Layers } from 'lucide-react';

export const PoolsPage: React.FC = () => {
  const navigate = useNavigate();
  const { pools } = usePool();

  // Calculate total statistics
  const totalTVL = pools.reduce((sum, pool) => sum + pool.tvlUsd, 0);
  const totalPools = pools.length;
  const uniquePairs = new Set(pools.map((p) => `${p.tokenASymbol}/${p.tokenBSymbol}`)).size;

  const handleSwap = (pool: PoolWithMetadata) => {
    // Navigate to swap page - could pass pool info via state
    navigate('/', { state: { selectedPool: pool } });
  };

  const handleAddLiquidity = (pool: PoolWithMetadata) => {
    // Navigate to liquidity page - could pass pool info via state
    navigate('/liquidity', { state: { selectedPool: pool } });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Liquidity Pools
          </h1>
          <p className="text-lg text-gray-600">
            Explore all available pools and their statistics
          </p>
        </div>

        {/* Pool Statistics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total TVL */}
          <div className="glass-strong rounded-2xl p-6 border border-gray-200 hover:border-purple-300 transition-colors">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-purple-100 rounded-xl">
                <Droplets className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-sm font-medium text-gray-600">
                Total Value Locked
              </h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {formatUSD(totalTVL)}
            </p>
          </div>

          {/* Total Pools */}
          <div className="glass-strong rounded-2xl p-6 border border-gray-200 hover:border-purple-300 transition-colors">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Layers className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-sm font-medium text-gray-600">
                Total Pools
              </h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {totalPools}
            </p>
          </div>

          {/* Trading Pairs */}
          <div className="glass-strong rounded-2xl p-6 border border-gray-200 hover:border-purple-300 transition-colors">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-green-100 rounded-xl">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-sm font-medium text-gray-600">
                Trading Pairs
              </h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {uniquePairs}
            </p>
          </div>
        </div>

        {/* Pool List */}
        <PoolList
          onSwap={handleSwap}
          onAddLiquidity={handleAddLiquidity}
        />
      </div>
    </div>
  );
};

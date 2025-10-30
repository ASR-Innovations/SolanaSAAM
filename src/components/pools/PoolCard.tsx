import React from 'react';
import { Card } from '../common/Card';
import { formatTokenAmountCompact, formatUSD } from '../../utils/formatting';
import type { PoolWithMetadata } from '../../types/pool';
import BigNumber from 'bignumber.js';

interface PoolCardProps {
  pool: PoolWithMetadata;
  onClick?: () => void;
}

export const PoolCard: React.FC<PoolCardProps> = ({ pool, onClick }) => {
  // Calculate exchange rate (tokenB per tokenA)
  const exchangeRate = new BigNumber(pool.liquidityB)
    .dividedBy(pool.liquidityA)
    .toNumber();

  return (
    <div onClick={onClick}>
      <Card
        hover={!!onClick}
        className={onClick ? 'cursor-pointer' : ''}
        padding="medium"
      >
      <div className="space-y-4">
        {/* Header: Token Pair and Shard */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-gray-900">
              {pool.tokenASymbol}/{pool.tokenBSymbol}
            </h3>
            <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-700 rounded-full">
              Shard #{pool.shardNumber}
            </span>
          </div>
        </div>

        {/* Liquidity Amounts */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500 mb-1">
              {pool.tokenASymbol} Liquidity
            </p>
            <p className="text-lg font-semibold text-gray-900">
              {formatTokenAmountCompact(pool.liquidityA, 6)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-1">
              {pool.tokenBSymbol} Liquidity
            </p>
            <p className="text-lg font-semibold text-gray-900">
              {formatTokenAmountCompact(pool.liquidityB, 6)}
            </p>
          </div>
        </div>

        {/* Exchange Rate */}
        <div className="pt-3 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-1">Exchange Rate</p>
          <p className="text-base font-medium text-gray-900">
            1 {pool.tokenASymbol} = {exchangeRate.toFixed(4)} {pool.tokenBSymbol}
          </p>
        </div>

        {/* TVL */}
        <div className="pt-3 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-1">Total Value Locked</p>
          <p className="text-2xl font-bold text-purple-600">
            {formatUSD(pool.tvlUsd)}
          </p>
        </div>
      </div>
      </Card>
    </div>
  );
};

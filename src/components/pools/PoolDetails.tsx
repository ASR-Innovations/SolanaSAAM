import React from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { truncateAddress, formatTokenAmount, formatUSD, formatTimestamp } from '../../utils/formatting';
import type { PoolWithMetadata } from '../../types/pool';
import BigNumber from 'bignumber.js';
import { ExternalLink, ArrowLeftRight, Plus } from 'lucide-react';

interface PoolDetailsProps {
  pool: PoolWithMetadata | null;
  isOpen: boolean;
  onClose: () => void;
  onSwap?: () => void;
  onAddLiquidity?: () => void;
}

export const PoolDetails: React.FC<PoolDetailsProps> = ({
  pool,
  isOpen,
  onClose,
  onSwap,
  onAddLiquidity,
}) => {
  if (!pool) return null;

  // Calculate exchange rates
  const exchangeRateAtoB = new BigNumber(pool.liquidityB)
    .dividedBy(pool.liquidityA)
    .toNumber();
  
  const exchangeRateBtoA = new BigNumber(pool.liquidityA)
    .dividedBy(pool.liquidityB)
    .toNumber();

  const explorerUrl = `https://explorer.solana.com/address/${pool.poolAddress}?cluster=devnet`;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Pool Details">
      <div className="space-y-6">
        {/* Pool Header */}
        <div className="text-center pb-4 border-b border-gray-200">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {pool.tokenASymbol}/{pool.tokenBSymbol}
          </h2>
          <span className="inline-block px-3 py-1 text-sm font-medium bg-purple-100 text-purple-700 rounded-full">
            Shard #{pool.shardNumber}
          </span>
        </div>

        {/* Pool Statistics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-500 mb-1">Total Value Locked</p>
            <p className="text-2xl font-bold text-purple-600">
              {formatUSD(pool.tvlUsd)}
            </p>
          </div>
          {pool.volume24h !== undefined && (
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-500 mb-1">24h Volume</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatUSD(pool.volume24h)}
              </p>
            </div>
          )}
        </div>

        {/* Current Reserves */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Current Reserves
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center bg-gray-50 rounded-xl p-4">
              <span className="font-medium text-gray-700">{pool.tokenASymbol}</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatTokenAmount(pool.liquidityA, 6, 2)}
              </span>
            </div>
            <div className="flex justify-between items-center bg-gray-50 rounded-xl p-4">
              <span className="font-medium text-gray-700">{pool.tokenBSymbol}</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatTokenAmount(pool.liquidityB, 6, 2)}
              </span>
            </div>
          </div>
        </div>

        {/* Exchange Rates */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Exchange Rates
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">
                1 {pool.tokenASymbol} =
              </span>
              <span className="font-medium text-gray-900">
                {exchangeRateAtoB.toFixed(6)} {pool.tokenBSymbol}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">
                1 {pool.tokenBSymbol} =
              </span>
              <span className="font-medium text-gray-900">
                {exchangeRateBtoA.toFixed(6)} {pool.tokenASymbol}
              </span>
            </div>
          </div>
        </div>

        {/* Pool Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Pool Information
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-start">
              <span className="text-gray-600">Pool Address</span>
              <a
                href={explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-purple-600 hover:text-purple-700 font-mono"
              >
                {truncateAddress(pool.poolAddress)}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-gray-600">Authority</span>
              <span className="font-mono text-gray-900">
                {truncateAddress(pool.authority)}
              </span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-gray-600">LP Token Mint</span>
              <span className="font-mono text-gray-900">
                {truncateAddress(pool.poolTokenMint)}
              </span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-gray-600">Token A Account</span>
              <span className="font-mono text-gray-900">
                {truncateAddress(pool.tokenAccountA)}
              </span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-gray-600">Token B Account</span>
              <span className="font-mono text-gray-900">
                {truncateAddress(pool.tokenAccountB)}
              </span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-gray-600">Deployed At</span>
              <span className="text-gray-900">
                {formatTimestamp(new Date(pool.deployedAt).getTime())}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="pt-4 border-t border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {onSwap && (
              <Button
                variant="primary"
                size="md"
                onClick={onSwap}
                className="w-full"
              >
                <ArrowLeftRight className="w-4 h-4 mr-2" />
                Swap
              </Button>
            )}
            {onAddLiquidity && (
              <Button
                variant="secondary"
                size="md"
                onClick={onAddLiquidity}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Liquidity
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

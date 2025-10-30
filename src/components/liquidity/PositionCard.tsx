import React from 'react';
import { Plus, Minus } from 'lucide-react';
import type { LiquidityPosition } from '../../services/liquidityService';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { formatTokenAmount, formatPercentage } from '../../utils/formatting';
import { useConfig } from '../../contexts/ConfigContext';

interface PositionCardProps {
  position: LiquidityPosition;
  onAddLiquidity?: () => void;
  onRemoveLiquidity?: () => void;
}

export const PositionCard: React.FC<PositionCardProps> = ({
  position,
  onAddLiquidity,
  onRemoveLiquidity,
}) => {
  const config = useConfig();

  const tokenA = config.getTokenByMint(position.pool.tokenA);
  const tokenB = config.getTokenByMint(position.pool.tokenB);

  if (!tokenA || !tokenB) {
    return null;
  }

  return (
    <Card className="hover:border-purple-300 transition-colors">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center -space-x-2">
              {tokenA.logoUri && (
                <img
                  src={tokenA.logoUri}
                  alt={tokenA.symbol}
                  className="w-8 h-8 rounded-full border-2 border-white"
                />
              )}
              {tokenB.logoUri && (
                <img
                  src={tokenB.logoUri}
                  alt={tokenB.symbol}
                  className="w-8 h-8 rounded-full border-2 border-white"
                />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {tokenA.symbol} / {tokenB.symbol}
              </h3>
              <p className="text-sm text-gray-500">Shard #{position.pool.shardNumber}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Pool Share</p>
            <p className="text-lg font-bold text-purple-600">
              {formatPercentage(position.sharePercent, 4)}
            </p>
          </div>
        </div>

        {/* LP Token Balance */}
        <div className="glass-strong p-4 rounded-xl border border-gray-200">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">LP Tokens</span>
              <span className="font-semibold text-gray-900">
                {formatTokenAmount(position.lpTokenBalance, 9, 6)}
              </span>
            </div>
          </div>
        </div>

        {/* Underlying Token Amounts */}
        <div className="glass-strong p-4 rounded-xl border border-gray-200">
          <p className="text-sm text-gray-600 mb-3">Your Liquidity</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {tokenA.logoUri && (
                  <img
                    src={tokenA.logoUri}
                    alt={tokenA.symbol}
                    className="w-5 h-5 rounded-full"
                  />
                )}
                <span className="text-sm font-medium text-gray-700">{tokenA.symbol}</span>
              </div>
              <span className="font-semibold text-gray-900">
                {formatTokenAmount(position.tokenAAmount, tokenA.decimals, 6)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {tokenB.logoUri && (
                  <img
                    src={tokenB.logoUri}
                    alt={tokenB.symbol}
                    className="w-5 h-5 rounded-full"
                  />
                )}
                <span className="text-sm font-medium text-gray-700">{tokenB.symbol}</span>
              </div>
              <span className="font-semibold text-gray-900">
                {formatTokenAmount(position.tokenBAmount, tokenB.decimals, 6)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {(onAddLiquidity || onRemoveLiquidity) && (
          <div className="flex gap-3">
            {onAddLiquidity && (
              <Button
                variant="secondary"
                size="md"
                className="flex-1"
                onClick={onAddLiquidity}
              >
                <Plus size={16} className="mr-1" />
                Add
              </Button>
            )}
            {onRemoveLiquidity && (
              <Button
                variant="secondary"
                size="md"
                className="flex-1"
                onClick={onRemoveLiquidity}
              >
                <Minus size={16} className="mr-1" />
                Remove
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

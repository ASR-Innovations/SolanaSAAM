import React from 'react';
import { ArrowDownUp, ExternalLink, CheckCircle, XCircle } from 'lucide-react';
import { useWallet } from '@solana/wallet-adapter-react';
import { TokenInput } from './TokenInput';
import { SwapSettings } from './SwapSettings';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { ErrorMessage } from '../common/ErrorMessage';
import { useSwap } from '../../hooks/useSwap';
import { useConfig } from '../../contexts/ConfigContext';
import { formatPercentage } from '../../utils/formatting';
import { FEES } from '../../utils/constants';

export const SwapInterface: React.FC = () => {
  const { connected } = useWallet();
  const config = useConfig();
  const {
    tokenIn,
    tokenOut,
    amountIn,
    amountOut,
    slippage,
    priceImpact,
    selectedPool,
    balanceIn,
    balanceOut,
    loading,
    error,
    txSignature,
    setTokenIn,
    setTokenOut,
    setAmountIn,
    setSlippage,
    swapTokens,
    executeSwap,
    clearError,
    clearTransaction,
    isValid,
  } = useSwap();

  const handleSwap = async () => {
    await executeSwap();
  };

  // Get price impact color
  const getPriceImpactColor = () => {
    if (priceImpact < 1) return 'text-green-600';
    if (priceImpact < 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Get price impact background color
  const getPriceImpactBgColor = () => {
    if (priceImpact < 1) return 'bg-green-50 border-green-200';
    if (priceImpact < 3) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      <Card>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Swap</h2>
          <SwapSettings slippage={slippage} onSlippageChange={setSlippage} />
        </div>

        {/* Token Input (From) */}
        <div className="mb-2">
          <TokenInput
            label="You pay"
            token={tokenIn}
            amount={amountIn}
            balance={balanceIn}
            tokens={config.tokens}
            onTokenSelect={setTokenIn}
            onAmountChange={setAmountIn}
            disabled={loading}
            showMaxButton={true}
          />
        </div>

        {/* Swap Direction Button */}
        <div className="flex justify-center -my-2 relative z-10">
          <button
            onClick={swapTokens}
            disabled={loading}
            className="p-3 bg-white rounded-xl border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
            aria-label="Swap tokens"
          >
            <ArrowDownUp 
              size={20} 
              className="text-gray-600 group-hover:text-purple-600 group-hover:rotate-180 transition-all duration-300" 
            />
          </button>
        </div>

        {/* Token Input (To) */}
        <div className="mb-6">
          <TokenInput
            label="You receive"
            token={tokenOut}
            amount={amountOut}
            balance={balanceOut}
            tokens={config.tokens}
            onTokenSelect={setTokenOut}
            onAmountChange={() => {}}
            disabled={loading}
            readOnly={true}
            showMaxButton={false}
          />
        </div>

        {/* Swap Details */}
        {tokenIn && tokenOut && amountIn && amountOut && selectedPool && (
          <div className="mb-6 space-y-3">
            {/* Price Impact */}
            <div className={`p-4 rounded-xl border ${getPriceImpactBgColor()}`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Price Impact</span>
                <span className={`text-sm font-bold ${getPriceImpactColor()}`}>
                  {formatPercentage(priceImpact, 2)}
                </span>
              </div>
            </div>

            {/* Exchange Rate */}
            <div className="glass-strong p-4 rounded-xl border border-gray-200">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Rate</span>
                  <span className="font-semibold text-gray-900">
                    1 {tokenIn.symbol} ≈ {(parseFloat(amountOut) / parseFloat(amountIn)).toFixed(6)} {tokenOut.symbol}
                  </span>
                </div>

                {/* Pool Fee */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Pool Fee</span>
                  <span className="font-semibold text-gray-900">
                    {FEES.POOL_FEE_PERCENT}%
                  </span>
                </div>

                {/* Slippage Tolerance */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Slippage Tolerance</span>
                  <span className="font-semibold text-gray-900">
                    {slippage}%
                  </span>
                </div>

                {/* Minimum Received */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-600">Minimum Received</span>
                  <span className="font-semibold text-gray-900">
                    {(parseFloat(amountOut) * (1 - slippage / 100)).toFixed(6)} {tokenOut.symbol}
                  </span>
                </div>
              </div>
            </div>

            {/* High Price Impact Warning */}
            {priceImpact >= 3 && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-800">
                  <span className="font-semibold">Warning:</span> High price impact! Consider reducing your swap amount.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6">
            <div className="relative">
              <ErrorMessage message={error} variant="error" />
              <button
                onClick={clearError}
                className="absolute top-4 right-4 text-red-600 hover:text-red-800"
                aria-label="Dismiss error"
              >
                <XCircle size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Success Message */}
        {txSignature && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
            <div className="flex items-start gap-3">
              <CheckCircle size={20} className="text-green-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-green-900 mb-1">
                  Swap Successful!
                </p>
                <a
                  href={`https://explorer.solana.com/tx/${txSignature}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-green-700 hover:text-green-800 underline flex items-center gap-1"
                >
                  View on Explorer
                  <ExternalLink size={14} />
                </a>
              </div>
              <button
                onClick={clearTransaction}
                className="text-green-600 hover:text-green-800"
              >
                <XCircle size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Swap Button */}
        {!connected ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Connect Wallet to Swap
          </Button>
        ) : !tokenIn || !tokenOut ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Select Tokens
          </Button>
        ) : !amountIn || amountIn === '0' ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Enter Amount
          </Button>
        ) : !isValid ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Insufficient Balance
          </Button>
        ) : (
          <Button
            variant="gradient"
            size="lg"
            className="w-full"
            onClick={handleSwap}
            loading={loading}
            disabled={loading}
          >
            {loading ? 'Swapping...' : 'Swap'}
          </Button>
        )}

        {/* Network Fee Info */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Network fee: ~0.000005 SOL
          </p>
        </div>
      </Card>
    </div>
  );
};

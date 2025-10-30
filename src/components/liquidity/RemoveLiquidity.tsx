import React from 'react';
import { ExternalLink, CheckCircle, XCircle, Minus } from 'lucide-react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { ErrorMessage } from '../common/ErrorMessage';
import { useLiquidity } from '../../hooks/useLiquidity';
import { useConfig } from '../../contexts/ConfigContext';
import { formatTokenAmount, sanitizeNumericInput } from '../../utils/formatting';
import BigNumber from 'bignumber.js';

export const RemoveLiquidity: React.FC = () => {
  const { connected } = useWallet();
  const config = useConfig();
  const {
    userPositions,
    selectedPool,
    lpTokenAmount,
    expectedTokenA,
    expectedTokenB,
    lpBalance,
    loading,
    error,
    txSignature,
    setSelectedPool,
    setLpTokenAmount,
    executeRemoveLiquidity,
    clearError,
    clearTransaction,
    isRemoveValid,
  } = useLiquidity();

  const [percentage, setPercentage] = React.useState<number>(0);

  // Get token info for selected pool
  const tokenA = selectedPool ? config.getTokenByMint(selectedPool.tokenA) : null;
  const tokenB = selectedPool ? config.getTokenByMint(selectedPool.tokenB) : null;

  const handlePositionSelect = (poolAddress: string) => {
    const position = userPositions.find((p) => p.pool.poolAddress === poolAddress);
    if (position) {
      setSelectedPool(position.pool);
      setLpTokenAmount('');
      setPercentage(0);
    }
  };

  const handleLpAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      setLpTokenAmount('');
      setPercentage(0);
      return;
    }

    const sanitized = sanitizeNumericInput(value, 9); // LP tokens have 9 decimals
    if (sanitized !== null) {
      setLpTokenAmount(sanitized);

      // Calculate percentage
      if (lpBalance && lpBalance !== '0') {
        const lpAmountSmallest = new BigNumber(sanitized).multipliedBy(new BigNumber(10).pow(9));
        const percent = lpAmountSmallest
          .dividedBy(lpBalance)
          .multipliedBy(100)
          .toNumber();
        setPercentage(Math.min(percent, 100));
      }
    }
  };

  const handlePercentageChange = (percent: number) => {
    setPercentage(percent);

    if (!lpBalance || lpBalance === '0') {
      setLpTokenAmount('');
      return;
    }

    // Calculate LP token amount based on percentage
    const lpAmountSmallest = new BigNumber(lpBalance)
      .multipliedBy(percent)
      .dividedBy(100);
    const lpAmountUI = lpAmountSmallest.dividedBy(new BigNumber(10).pow(9)).toFixed();
    setLpTokenAmount(lpAmountUI);
  };

  const handleMaxClick = () => {
    if (lpBalance) {
      const formattedBalance = formatTokenAmount(lpBalance, 9);
      setLpTokenAmount(formattedBalance);
      setPercentage(100);
    }
  };

  const selectedPosition = userPositions.find(
    (p) => p.pool.poolAddress === selectedPool?.poolAddress
  );

  return (
    <div className="w-full max-w-lg mx-auto">
      <Card>
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Remove Liquidity</h2>
          <p className="text-sm text-gray-600 mt-1">
            Withdraw your tokens from a liquidity pool
          </p>
        </div>

        {/* User Positions */}
        {userPositions.length > 0 ? (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-600 mb-3 px-1">
              Your Positions
            </label>
            <div className="space-y-2">
              {userPositions.map((position) => {
                const posTokenA = config.getTokenByMint(position.pool.tokenA);
                const posTokenB = config.getTokenByMint(position.pool.tokenB);

                if (!posTokenA || !posTokenB) return null;

                return (
                  <button
                    key={position.pool.poolAddress}
                    onClick={() => handlePositionSelect(position.pool.poolAddress)}
                    disabled={loading}
                    className={`w-full p-4 rounded-xl transition-all ${
                      selectedPool?.poolAddress === position.pool.poolAddress
                        ? 'bg-purple-50 border-2 border-purple-300'
                        : 'glass-strong border-2 border-gray-200 hover:border-purple-300'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center -space-x-2">
                          {posTokenA.logoUri && (
                            <img
                              src={posTokenA.logoUri}
                              alt={posTokenA.symbol}
                              className="w-8 h-8 rounded-full border-2 border-white"
                            />
                          )}
                          {posTokenB.logoUri && (
                            <img
                              src={posTokenB.logoUri}
                              alt={posTokenB.symbol}
                              className="w-8 h-8 rounded-full border-2 border-white"
                            />
                          )}
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-gray-900">
                            {posTokenA.symbol} / {posTokenB.symbol}
                          </p>
                          <p className="text-sm text-gray-600">Shard #{position.pool.shardNumber}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">LP Tokens</p>
                        <p className="font-semibold text-gray-900">
                          {formatTokenAmount(position.lpTokenBalance, 9, 6)}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mb-6 p-8 text-center glass-strong rounded-xl border border-gray-200">
            <Minus size={48} className="mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600 font-medium mb-1">No Liquidity Positions</p>
            <p className="text-sm text-gray-500">
              You don't have any liquidity positions yet
            </p>
          </div>
        )}

        {/* LP Token Amount Input */}
        {selectedPool && tokenA && tokenB && (
          <>
            <div className="mb-4">
              <div className="flex items-center justify-between px-1 mb-2">
                <label className="text-sm font-medium text-gray-600">Amount to Remove</label>
                <span className="text-sm text-gray-500">
                  Balance: {formatTokenAmount(lpBalance, 9, 6)} LP
                </span>
              </div>
              <div className="glass-strong rounded-2xl p-4 border border-gray-200 hover:border-purple-300 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex-1 flex flex-col items-end">
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="0.0"
                      value={lpTokenAmount}
                      onChange={handleLpAmountChange}
                      disabled={loading}
                      className="w-full text-right text-2xl font-semibold bg-transparent border-none outline-none text-gray-900 placeholder-gray-300 disabled:cursor-not-allowed"
                    />
                    <button
                      onClick={handleMaxClick}
                      disabled={loading}
                      className="mt-1 text-xs font-medium text-purple-600 hover:text-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      MAX
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Percentage Slider */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">Percentage</span>
                <span className="text-sm font-bold text-purple-600">{percentage.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={percentage}
                onChange={(e) => handlePercentageChange(parseFloat(e.target.value))}
                disabled={loading}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <div className="flex justify-between mt-2">
                {[25, 50, 75, 100].map((percent) => (
                  <button
                    key={percent}
                    onClick={() => handlePercentageChange(percent)}
                    disabled={loading}
                    className="px-3 py-1 text-xs font-medium text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {percent}%
                  </button>
                ))}
              </div>
            </div>

            {/* Expected Tokens to Receive */}
            {expectedTokenA && expectedTokenB && (
              <div className="mb-6 glass-strong p-4 rounded-xl border border-gray-200">
                <p className="text-sm text-gray-600 mb-3">You will receive</p>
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
                      {parseFloat(expectedTokenA).toFixed(6)}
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
                      {parseFloat(expectedTokenB).toFixed(6)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Position Info */}
            {selectedPosition && (
              <div className="mb-6 glass-strong p-4 rounded-xl border border-gray-200">
                <p className="text-sm text-gray-600 mb-3">Your Position</p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Pool Share</span>
                    <span className="font-semibold text-gray-900">
                      {selectedPosition.sharePercent.toFixed(4)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">{tokenA.symbol}</span>
                    <span className="font-semibold text-gray-900">
                      {formatTokenAmount(selectedPosition.tokenAAmount, tokenA.decimals, 6)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">{tokenB.symbol}</span>
                    <span className="font-semibold text-gray-900">
                      {formatTokenAmount(selectedPosition.tokenBAmount, tokenB.decimals, 6)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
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
                  Liquidity Removed Successfully!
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
              <button onClick={clearTransaction} className="text-green-600 hover:text-green-800">
                <XCircle size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Remove Liquidity Button */}
        {!connected ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Connect Wallet to Remove Liquidity
          </Button>
        ) : userPositions.length === 0 ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            No Positions Available
          </Button>
        ) : !selectedPool ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Select a Position
          </Button>
        ) : !lpTokenAmount || lpTokenAmount === '0' ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Enter Amount
          </Button>
        ) : !isRemoveValid ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Insufficient LP Token Balance
          </Button>
        ) : (
          <Button
            variant="gradient"
            size="lg"
            className="w-full"
            onClick={executeRemoveLiquidity}
            loading={loading}
            disabled={loading}
          >
            {loading ? 'Removing Liquidity...' : 'Remove Liquidity'}
          </Button>
        )}

        {/* Network Fee Info */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">Network fee: ~0.000005 SOL</p>
        </div>
      </Card>
    </div>
  );
};

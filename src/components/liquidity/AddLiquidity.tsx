import React from 'react';
import { ChevronDown, ExternalLink, CheckCircle, XCircle, Plus } from 'lucide-react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { ErrorMessage } from '../common/ErrorMessage';
import { useLiquidity } from '../../hooks/useLiquidity';
import { useConfig } from '../../contexts/ConfigContext';
import { usePool } from '../../contexts/PoolContext';
import type { Token } from '../../types/token';
import type { Pool } from '../../types/pool';
import { formatTokenAmount, sanitizeNumericInput } from '../../utils/formatting';

export const AddLiquidity: React.FC = () => {
  const { connected } = useWallet();
  const config = useConfig();
  const { pools: poolsWithMetadata } = usePool();
  const {
    tokenA,
    tokenB,
    selectedPool,
    amountA,
    amountB,
    expectedLpTokens,
    balanceA,
    balanceB,
    loading,
    error,
    txSignature,
    setTokenA,
    setTokenB,
    setSelectedPool,
    setAmountA,
    setAmountB,
    getAvailablePools,
    executeAddLiquidity,
    clearError,
    clearTransaction,
    isAddValid,
  } = useLiquidity();

  const [isTokenAModalOpen, setIsTokenAModalOpen] = React.useState(false);
  const [isTokenBModalOpen, setIsTokenBModalOpen] = React.useState(false);
  const [isPoolModalOpen, setIsPoolModalOpen] = React.useState(false);

  const availablePools = getAvailablePools();

  const handleAmountAChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      setAmountA('');
      setAmountB('');
      return;
    }

    const sanitized = sanitizeNumericInput(value, tokenA?.decimals || 18);
    if (sanitized !== null) {
      setAmountA(sanitized);
    }
  };

  const handleAmountBChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      setAmountA('');
      setAmountB('');
      return;
    }

    const sanitized = sanitizeNumericInput(value, tokenB?.decimals || 18);
    if (sanitized !== null) {
      setAmountB(sanitized);
    }
  };

  const handleMaxA = () => {
    if (balanceA && tokenA) {
      const formattedBalance = formatTokenAmount(balanceA, tokenA.decimals);
      setAmountA(formattedBalance);
    }
  };

  const handleMaxB = () => {
    if (balanceB && tokenB) {
      const formattedBalance = formatTokenAmount(balanceB, tokenB.decimals);
      setAmountB(formattedBalance);
    }
  };

  const handleTokenASelect = (token: Token) => {
    setTokenA(token);
    setIsTokenAModalOpen(false);
  };

  const handleTokenBSelect = (token: Token) => {
    setTokenB(token);
    setIsTokenBModalOpen(false);
  };

  const handlePoolSelect = (pool: Pool) => {
    setSelectedPool(pool);
    setIsPoolModalOpen(false);
  };

  const getPoolMetadata = (pool: Pool) => {
    return poolsWithMetadata.find((p) => p.poolAddress === pool.poolAddress);
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      <Card>
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Add Liquidity</h2>
          <p className="text-sm text-gray-600 mt-1">
            Add tokens to a liquidity pool to earn trading fees
          </p>
        </div>

        {/* Token Pair Selection */}
        <div className="mb-6 space-y-4">
          {/* Token A Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-sm font-medium text-gray-600">First Token</label>
              {balanceA && tokenA && (
                <span className="text-sm text-gray-500">
                  Balance: {formatTokenAmount(balanceA, tokenA.decimals, 6)} {tokenA.symbol}
                </span>
              )}
            </div>
            <div className="glass-strong rounded-2xl p-4 border border-gray-200 hover:border-purple-300 transition-colors">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsTokenAModalOpen(true)}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-white/80 hover:bg-white rounded-xl border border-gray-200 hover:border-purple-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {tokenA ? (
                    <>
                      {tokenA.logoUri && (
                        <img
                          src={tokenA.logoUri}
                          alt={tokenA.symbol}
                          className="w-6 h-6 rounded-full"
                        />
                      )}
                      <span className="font-semibold text-gray-900">{tokenA.symbol}</span>
                    </>
                  ) : (
                    <span className="font-semibold text-gray-500">Select</span>
                  )}
                  <ChevronDown size={16} className="text-gray-400 group-hover:text-purple-500" />
                </button>

                <div className="flex-1 flex flex-col items-end">
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0.0"
                    value={amountA}
                    onChange={handleAmountAChange}
                    disabled={loading || !tokenA || !selectedPool}
                    className="w-full text-right text-2xl font-semibold bg-transparent border-none outline-none text-gray-900 placeholder-gray-300 disabled:cursor-not-allowed"
                  />
                  {balanceA && tokenA && (
                    <button
                      onClick={handleMaxA}
                      disabled={loading || !selectedPool}
                      className="mt-1 text-xs font-medium text-purple-600 hover:text-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      MAX
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Plus Icon */}
          <div className="flex justify-center">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Plus size={20} className="text-gray-600" />
            </div>
          </div>

          {/* Token B Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-sm font-medium text-gray-600">Second Token</label>
              {balanceB && tokenB && (
                <span className="text-sm text-gray-500">
                  Balance: {formatTokenAmount(balanceB, tokenB.decimals, 6)} {tokenB.symbol}
                </span>
              )}
            </div>
            <div className="glass-strong rounded-2xl p-4 border border-gray-200 hover:border-purple-300 transition-colors">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsTokenBModalOpen(true)}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-white/80 hover:bg-white rounded-xl border border-gray-200 hover:border-purple-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {tokenB ? (
                    <>
                      {tokenB.logoUri && (
                        <img
                          src={tokenB.logoUri}
                          alt={tokenB.symbol}
                          className="w-6 h-6 rounded-full"
                        />
                      )}
                      <span className="font-semibold text-gray-900">{tokenB.symbol}</span>
                    </>
                  ) : (
                    <span className="font-semibold text-gray-500">Select</span>
                  )}
                  <ChevronDown size={16} className="text-gray-400 group-hover:text-purple-500" />
                </button>

                <div className="flex-1 flex flex-col items-end">
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0.0"
                    value={amountB}
                    onChange={handleAmountBChange}
                    disabled={loading || !tokenB || !selectedPool}
                    className="w-full text-right text-2xl font-semibold bg-transparent border-none outline-none text-gray-900 placeholder-gray-300 disabled:cursor-not-allowed"
                  />
                  {balanceB && tokenB && (
                    <button
                      onClick={handleMaxB}
                      disabled={loading || !selectedPool}
                      className="mt-1 text-xs font-medium text-purple-600 hover:text-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      MAX
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pool Shard Selector */}
        {tokenA && tokenB && availablePools.length > 0 && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-600 mb-2 px-1">
              Select Pool Shard
            </label>
            <button
              onClick={() => setIsPoolModalOpen(true)}
              disabled={loading}
              className="w-full glass-strong rounded-xl p-4 border border-gray-200 hover:border-purple-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {selectedPool ? (
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">
                      Shard #{selectedPool.shardNumber}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatTokenAmount(selectedPool.liquidityA, tokenA.decimals, 2)}{' '}
                      {tokenA.symbol} / {formatTokenAmount(selectedPool.liquidityB, tokenB.decimals, 2)}{' '}
                      {tokenB.symbol}
                    </p>
                  </div>
                  <ChevronDown size={20} className="text-gray-400" />
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Select a pool shard</span>
                  <ChevronDown size={20} className="text-gray-400" />
                </div>
              )}
            </button>
          </div>
        )}

        {/* Expected LP Tokens */}
        {selectedPool && expectedLpTokens && (
          <div className="mb-6 glass-strong p-4 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Expected LP Tokens</span>
              <span className="font-semibold text-gray-900">
                {parseFloat(expectedLpTokens).toFixed(6)}
              </span>
            </div>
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
                  Liquidity Added Successfully!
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

        {/* Add Liquidity Button */}
        {!connected ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Connect Wallet to Add Liquidity
          </Button>
        ) : !tokenA || !tokenB ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Select Token Pair
          </Button>
        ) : availablePools.length === 0 ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            No Pool Available for This Pair
          </Button>
        ) : !selectedPool ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Select Pool Shard
          </Button>
        ) : !amountA || amountA === '0' || !amountB || amountB === '0' ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Enter Amounts
          </Button>
        ) : !isAddValid ? (
          <Button variant="primary" size="lg" className="w-full" disabled>
            Insufficient Balance
          </Button>
        ) : (
          <Button
            variant="gradient"
            size="lg"
            className="w-full"
            onClick={executeAddLiquidity}
            loading={loading}
            disabled={loading}
          >
            {loading ? 'Adding Liquidity...' : 'Add Liquidity'}
          </Button>
        )}

        {/* Network Fee Info */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">Network fee: ~0.000005 SOL</p>
        </div>
      </Card>

      {/* Token A Selection Modal */}
      <Modal
        isOpen={isTokenAModalOpen}
        onClose={() => setIsTokenAModalOpen(false)}
        title="Select first token"
        maxWidth="sm"
      >
        <div className="space-y-2">
          {config.tokens.map((token) => (
            <button
              key={token.mint}
              onClick={() => handleTokenASelect(token)}
              disabled={token.mint === tokenB?.mint}
              className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${
                tokenA?.mint === token.mint
                  ? 'bg-purple-50 border-2 border-purple-300'
                  : token.mint === tokenB?.mint
                  ? 'bg-gray-100 border-2 border-transparent opacity-50 cursor-not-allowed'
                  : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
              }`}
            >
              {token.logoUri && (
                <img src={token.logoUri} alt={token.symbol} className="w-8 h-8 rounded-full" />
              )}
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-900">{token.symbol}</div>
                <div className="text-sm text-gray-500">{token.name}</div>
              </div>
            </button>
          ))}
        </div>
      </Modal>

      {/* Token B Selection Modal */}
      <Modal
        isOpen={isTokenBModalOpen}
        onClose={() => setIsTokenBModalOpen(false)}
        title="Select second token"
        maxWidth="sm"
      >
        <div className="space-y-2">
          {config.tokens.map((token) => (
            <button
              key={token.mint}
              onClick={() => handleTokenBSelect(token)}
              disabled={token.mint === tokenA?.mint}
              className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${
                tokenB?.mint === token.mint
                  ? 'bg-purple-50 border-2 border-purple-300'
                  : token.mint === tokenA?.mint
                  ? 'bg-gray-100 border-2 border-transparent opacity-50 cursor-not-allowed'
                  : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
              }`}
            >
              {token.logoUri && (
                <img src={token.logoUri} alt={token.symbol} className="w-8 h-8 rounded-full" />
              )}
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-900">{token.symbol}</div>
                <div className="text-sm text-gray-500">{token.name}</div>
              </div>
            </button>
          ))}
        </div>
      </Modal>

      {/* Pool Selection Modal */}
      <Modal
        isOpen={isPoolModalOpen}
        onClose={() => setIsPoolModalOpen(false)}
        title="Select pool shard"
        maxWidth="md"
      >
        <div className="space-y-2">
          {availablePools.map((pool) => {
            const metadata = getPoolMetadata(pool);
            return (
              <button
                key={pool.poolAddress}
                onClick={() => handlePoolSelect(pool)}
                className={`w-full p-4 rounded-xl transition-all ${
                  selectedPool?.poolAddress === pool.poolAddress
                    ? 'bg-purple-50 border-2 border-purple-300'
                    : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900">Shard #{pool.shardNumber}</span>
                  {metadata && (
                    <span className="text-sm text-gray-600">
                      TVL: ${metadata.tvlUsd.toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-600 text-left">
                  {formatTokenAmount(pool.liquidityA, tokenA!.decimals, 2)} {tokenA!.symbol} /{' '}
                  {formatTokenAmount(pool.liquidityB, tokenB!.decimals, 2)} {tokenB!.symbol}
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};

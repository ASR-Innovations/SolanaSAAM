import React, { useEffect, useState, useCallback } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { RefreshCw, TrendingUp, Wallet } from 'lucide-react';
import { WalletService } from '../../services/walletService';
import type { TokenBalance } from '../../services/walletService';
import { useConfig } from '../../contexts/ConfigContext';
import { formatTokenAmount } from '../../utils/formatting';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorMessage } from '../common/ErrorMessage';

export const WalletBalance: React.FC = () => {
  const { publicKey, connected } = useWallet();
  const { connection } = useConnection();
  const { tokens } = useConfig();
  const [balances, setBalances] = useState<TokenBalance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBalances = useCallback(async () => {
    if (!publicKey || !connected) {
      setBalances([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const walletService = new WalletService(connection);
      const fetchedBalances = await walletService.getTokenBalances(
        publicKey.toBase58(),
        tokens
      );

      setBalances(fetchedBalances);
    } catch (err) {
      console.error('Error fetching token balances:', err);
      setError('Failed to fetch token balances');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [publicKey, connected, connection, tokens]);

  // Fetch balances when wallet connects or changes
  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchBalances();
  };

  // Token color schemes
  const tokenColors: Record<string, { from: string; to: string; bg: string; text: string }> = {
    SOL: { from: 'from-purple-500', to: 'to-indigo-600', bg: 'bg-purple-100', text: 'text-purple-700' },
    USDC: { from: 'from-blue-500', to: 'to-cyan-600', bg: 'bg-blue-100', text: 'text-blue-700' },
    USDT: { from: 'from-green-500', to: 'to-emerald-600', bg: 'bg-green-100', text: 'text-green-700' },
    ETH: { from: 'from-indigo-500', to: 'to-purple-600', bg: 'bg-indigo-100', text: 'text-indigo-700' },
  };

  if (!connected) {
    return null;
  }

  if (loading && balances.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-xl border border-gray-200 rounded-3xl p-6 shadow-lg">
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="sm" />
          <span className="ml-3 text-gray-600 text-sm font-medium">Loading balances...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white/80 backdrop-blur-xl border border-gray-200 rounded-3xl p-6 shadow-lg">
        <ErrorMessage message={error} variant="error" />
      </div>
    );
  }

  return (
    <div className="bg-white/80 backdrop-blur-xl border border-gray-200 rounded-3xl p-6 shadow-lg relative overflow-hidden">
      {/* Decorative gradient */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 rounded-full blur-3xl" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Your Balances</h3>
              <p className="text-xs text-gray-500">Real-time portfolio</p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="text-gray-500 hover:text-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-xl p-2 disabled:opacity-50 hover:bg-purple-50 group"
            aria-label="Refresh balances"
          >
            <RefreshCw 
              size={18} 
              className={`${refreshing ? 'animate-spin' : ''} group-hover:rotate-180 transition-transform duration-500`}
            />
          </button>
        </div>

        <div className="space-y-3">
          {balances.map((balance) => {
            const colors = tokenColors[balance.token.symbol] || tokenColors.SOL;
            return (
              <div
                key={balance.token.symbol}
                className="group relative"
              >
                {/* Hover glow effect */}
                <div className={`absolute inset-0 bg-gradient-to-r ${colors.from} ${colors.to} opacity-0 group-hover:opacity-10 rounded-2xl blur-xl transition-opacity`} />
                
                <div className="relative flex items-center justify-between py-4 px-4 bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-2xl hover:border-gray-300 transition-all group-hover:shadow-md">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${colors.from} ${colors.to} rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                      <span className="text-white text-lg font-bold">
                        {balance.token.symbol.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="text-gray-900 font-bold text-base">
                        {balance.token.symbol}
                      </p>
                      <p className="text-gray-500 text-xs font-medium">{balance.token.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-900 font-bold text-lg">
                      {formatTokenAmount(balance.balance, balance.token.decimals, 4)}
                    </p>
                    <div className="flex items-center gap-1 justify-end">
                      <TrendingUp size={12} className="text-green-500" />
                      <p className={`text-xs font-semibold ${colors.text}`}>{balance.token.symbol}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {balances.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600 font-medium mb-1">No tokens found</p>
            <p className="text-sm text-gray-500">Start trading to see your balances</p>
          </div>
        )}
      </div>
    </div>
  );
};

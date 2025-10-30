import React, { useState, useMemo } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { TransactionList } from '../components/history/TransactionList';
import { useTransactions } from '../contexts/TransactionContext';
import { History, Search, TrendingUp, TrendingDown, Activity } from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const { connected } = useWallet();
  const { transactions } = useTransactions();
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate statistics
  const stats = useMemo(() => {
    const swaps = transactions.filter(tx => tx.type === 'swap').length;
    const addLiquidity = transactions.filter(tx => tx.type === 'add_liquidity').length;
    const removeLiquidity = transactions.filter(tx => tx.type === 'remove_liquidity').length;
    const confirmed = transactions.filter(tx => tx.status === 'confirmed').length;
    const pending = transactions.filter(tx => tx.status === 'pending').length;
    const failed = transactions.filter(tx => tx.status === 'failed').length;

    return {
      total: transactions.length,
      swaps,
      addLiquidity,
      removeLiquidity,
      confirmed,
      pending,
      failed,
    };
  }, [transactions]);

  // Filter transactions by search query
  const filteredTransactions = useMemo(() => {
    if (!searchQuery.trim()) {
      return transactions;
    }

    const query = searchQuery.toLowerCase();
    return transactions.filter(tx => {
      // Search by signature
      if (tx.signature.toLowerCase().includes(query)) {
        return true;
      }

      // Search by type
      if (tx.type.toLowerCase().includes(query)) {
        return true;
      }

      // Search by status
      if (tx.status.toLowerCase().includes(query)) {
        return true;
      }

      return false;
    });
  }, [transactions, searchQuery]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Transaction History
          </h1>
          <p className="text-lg text-gray-600">
            View and track all your DEX transactions
          </p>
        </div>

        {!connected ? (
          <div className="glass-strong rounded-2xl p-12 border border-gray-200 text-center">
            <History className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Connect Your Wallet
            </h2>
            <p className="text-gray-600">
              Connect your wallet to view your transaction history
            </p>
          </div>
        ) : (
          <>
            {/* Statistics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              {/* Total Transactions */}
              <div className="glass-strong rounded-xl p-5 border border-gray-200 hover:border-purple-300 transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Activity className="w-5 h-5 text-purple-600" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-600">
                    Total
                  </h3>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.total}
                </p>
              </div>

              {/* Swaps */}
              <div className="glass-strong rounded-xl p-5 border border-gray-200 hover:border-blue-300 transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-600">
                    Swaps
                  </h3>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.swaps}
                </p>
              </div>

              {/* Add Liquidity */}
              <div className="glass-strong rounded-xl p-5 border border-gray-200 hover:border-green-300 transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-600">
                    Added
                  </h3>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.addLiquidity}
                </p>
              </div>

              {/* Remove Liquidity */}
              <div className="glass-strong rounded-xl p-5 border border-gray-200 hover:border-orange-300 transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <TrendingDown className="w-5 h-5 text-orange-600" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-600">
                    Removed
                  </h3>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.removeLiquidity}
                </p>
              </div>
            </div>

            {/* Status Summary */}
            {(stats.pending > 0 || stats.failed > 0) && (
              <div className="glass-strong rounded-xl p-4 border border-gray-200 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-600">
                        Confirmed: <span className="font-semibold text-gray-900">{stats.confirmed}</span>
                      </span>
                    </div>
                    {stats.pending > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                        <span className="text-gray-600">
                          Pending: <span className="font-semibold text-gray-900">{stats.pending}</span>
                        </span>
                      </div>
                    )}
                    {stats.failed > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span className="text-gray-600">
                          Failed: <span className="font-semibold text-gray-900">{stats.failed}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Search Bar */}
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by signature, type, or status..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Transaction List */}
            <TransactionList />

            {/* No Results Message */}
            {searchQuery && filteredTransactions.length === 0 && (
              <div className="glass-strong rounded-xl p-8 border border-gray-200 text-center mt-6">
                <p className="text-gray-600">
                  No transactions found matching "{searchQuery}"
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { Filter, Trash2 } from 'lucide-react';
import { useTransactions } from '../../contexts';
import { TransactionItem } from './TransactionItem';
import { Button } from '../common/Button';
import { Card } from '../common/Card';

type FilterType = 'all' | 'swap' | 'add_liquidity' | 'remove_liquidity';

export const TransactionList: React.FC = () => {
  const { transactions, clearTransactions } = useTransactions();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredTransactions = useMemo(() => {
    if (filter === 'all') {
      return transactions;
    }
    return transactions.filter(tx => tx.type === filter);
  }, [transactions, filter]);

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all transaction history?')) {
      clearTransactions();
    }
  };

  const filterOptions: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'swap', label: 'Swaps' },
    { value: 'add_liquidity', label: 'Add Liquidity' },
    { value: 'remove_liquidity', label: 'Remove Liquidity' },
  ];

  return (
    <div className="space-y-4">
      {/* Header with filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-text-secondary" />
          <div className="flex gap-2">
            {filterOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  filter === option.value
                    ? 'bg-primary text-white'
                    : 'bg-surface text-text-secondary hover:bg-surface-hover'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {transactions.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleClearHistory}
            className="flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear History
          </Button>
        )}
      </div>

      {/* Transaction list */}
      {filteredTransactions.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <div className="text-text-secondary mb-2">
              {filter === 'all' 
                ? 'No transactions yet'
                : `No ${filterOptions.find(o => o.value === filter)?.label.toLowerCase()} transactions`
              }
            </div>
            <p className="text-sm text-text-secondary">
              Your transaction history will appear here
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredTransactions.map(transaction => (
            <TransactionItem key={transaction.signature} transaction={transaction} />
          ))}
        </div>
      )}

      {/* Transaction count */}
      {filteredTransactions.length > 0 && (
        <div className="text-center text-sm text-text-secondary">
          Showing {filteredTransactions.length} of {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
};

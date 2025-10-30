import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useConnection } from '@solana/wallet-adapter-react';
import { TransactionService, type Transaction } from '../services/transactionService';

interface TransactionContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (signature: string, updates: Partial<Omit<Transaction, 'signature' | 'type'>>) => void;
  deleteTransaction: (signature: string) => void;
  clearTransactions: () => void;
  getTransactionsByType: (type: Transaction['type']) => Transaction[];
  refreshTransactions: () => void;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export const TransactionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { connection } = useConnection();
  const [transactionService] = useState(() => new TransactionService(connection));
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Load transactions from storage
  const refreshTransactions = useCallback(() => {
    const stored = transactionService.getTransactions();
    setTransactions(stored);
  }, [transactionService]);

  // Initialize transactions and resume polling
  useEffect(() => {
    refreshTransactions();
    transactionService.resumePolling();

    return () => {
      transactionService.destroy();
    };
  }, [transactionService, refreshTransactions]);

  // Update connection when it changes
  useEffect(() => {
    transactionService.updateConnection(connection);
  }, [connection, transactionService]);

  // Add transaction
  const addTransaction = useCallback((transaction: Transaction) => {
    transactionService.addTransaction(transaction);
    refreshTransactions();
  }, [transactionService, refreshTransactions]);

  // Update transaction
  const updateTransaction = useCallback((
    signature: string,
    updates: Partial<Omit<Transaction, 'signature' | 'type'>>
  ) => {
    transactionService.updateTransaction(signature, updates);
    refreshTransactions();
  }, [transactionService, refreshTransactions]);

  // Delete transaction
  const deleteTransaction = useCallback((signature: string) => {
    transactionService.deleteTransaction(signature);
    refreshTransactions();
  }, [transactionService, refreshTransactions]);

  // Clear all transactions
  const clearTransactions = useCallback(() => {
    transactionService.clearTransactions();
    refreshTransactions();
  }, [transactionService, refreshTransactions]);

  // Get transactions by type
  const getTransactionsByType = useCallback((type: Transaction['type']) => {
    return transactionService.getTransactionsByType(type);
  }, [transactionService]);

  const value: TransactionContextType = {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    clearTransactions,
    getTransactionsByType,
    refreshTransactions,
  };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = (): TransactionContextType => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return context;
};

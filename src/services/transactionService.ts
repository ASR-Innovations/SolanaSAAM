import { Connection } from '@solana/web3.js';
import type { SwapTransaction, LiquidityTransaction } from '../types/transaction';

export type Transaction = SwapTransaction | LiquidityTransaction;

const STORAGE_KEY = 'dex_transaction_history';
const MAX_TRANSACTIONS = 100;
const POLL_INTERVAL = 5000; // 5 seconds

/**
 * Service for managing transaction history storage and retrieval
 */
export class TransactionService {
  private connection: Connection;
  private pollingIntervals: Map<string, NodeJS.Timeout> = new Map();

  constructor(connection: Connection) {
    this.connection = connection;
  }

  /**
   * Get all transactions from local storage
   * @returns Array of transactions
   */
  getTransactions(): Transaction[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        return [];
      }
      return JSON.parse(stored) as Transaction[];
    } catch (error) {
      console.error('Error reading transaction history:', error);
      return [];
    }
  }

  /**
   * Get transactions filtered by type
   * @param type - Transaction type to filter by
   * @returns Array of filtered transactions
   */
  getTransactionsByType(type: Transaction['type']): Transaction[] {
    const transactions = this.getTransactions();
    return transactions.filter(tx => tx.type === type);
  }

  /**
   * Get a specific transaction by signature
   * @param signature - Transaction signature
   * @returns Transaction or undefined if not found
   */
  getTransaction(signature: string): Transaction | undefined {
    const transactions = this.getTransactions();
    return transactions.find(tx => tx.signature === signature);
  }

  /**
   * Add a new transaction to storage
   * @param transaction - Transaction to add
   */
  addTransaction(transaction: Transaction): void {
    try {
      const transactions = this.getTransactions();
      
      // Add new transaction at the beginning
      transactions.unshift(transaction);
      
      // Keep only the most recent transactions
      const trimmed = transactions.slice(0, MAX_TRANSACTIONS);
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));

      // Start polling for pending transactions
      if (transaction.status === 'pending') {
        this.startPolling(transaction.signature);
      }
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  }

  /**
   * Update an existing transaction
   * @param signature - Transaction signature
   * @param updates - Partial transaction updates
   */
  updateTransaction(
    signature: string,
    updates: Partial<Omit<Transaction, 'signature' | 'type'>>
  ): void {
    try {
      const transactions = this.getTransactions();
      const index = transactions.findIndex(tx => tx.signature === signature);
      
      if (index !== -1) {
        transactions[index] = { ...transactions[index], ...updates };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));

        // Stop polling if transaction is no longer pending
        if (updates.status && updates.status !== 'pending') {
          this.stopPolling(signature);
        }
      }
    } catch (error) {
      console.error('Error updating transaction:', error);
    }
  }

  /**
   * Delete a transaction from storage
   * @param signature - Transaction signature
   */
  deleteTransaction(signature: string): void {
    try {
      const transactions = this.getTransactions();
      const filtered = transactions.filter(tx => tx.signature !== signature);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      this.stopPolling(signature);
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  }

  /**
   * Clear all transactions from storage
   */
  clearTransactions(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
      this.stopAllPolling();
    } catch (error) {
      console.error('Error clearing transactions:', error);
    }
  }

  /**
   * Start polling for transaction status
   * @param signature - Transaction signature to poll
   */
  private startPolling(signature: string): void {
    // Don't start if already polling
    if (this.pollingIntervals.has(signature)) {
      return;
    }

    const poll = async () => {
      try {
        const status = await this.connection.getSignatureStatus(signature);
        
        if (status.value) {
          if (status.value.confirmationStatus === 'confirmed' || 
              status.value.confirmationStatus === 'finalized') {
            // Transaction confirmed
            this.updateTransaction(signature, { status: 'confirmed' });
          } else if (status.value.err) {
            // Transaction failed
            this.updateTransaction(signature, { status: 'failed' });
          }
        }
      } catch (error) {
        console.error(`Error polling transaction ${signature}:`, error);
      }
    };

    // Poll immediately
    poll();

    // Set up interval
    const interval = setInterval(poll, POLL_INTERVAL);
    this.pollingIntervals.set(signature, interval);

    // Auto-stop after 2 minutes
    setTimeout(() => {
      this.stopPolling(signature);
    }, 120000);
  }

  /**
   * Stop polling for a specific transaction
   * @param signature - Transaction signature
   */
  private stopPolling(signature: string): void {
    const interval = this.pollingIntervals.get(signature);
    if (interval) {
      clearInterval(interval);
      this.pollingIntervals.delete(signature);
    }
  }

  /**
   * Stop all polling intervals
   */
  private stopAllPolling(): void {
    this.pollingIntervals.forEach(interval => clearInterval(interval));
    this.pollingIntervals.clear();
  }

  /**
   * Resume polling for all pending transactions
   */
  resumePolling(): void {
    const transactions = this.getTransactions();
    const pending = transactions.filter(tx => tx.status === 'pending');
    
    pending.forEach(tx => {
      this.startPolling(tx.signature);
    });
  }

  /**
   * Update connection instance
   * @param connection - New connection instance
   */
  updateConnection(connection: Connection): void {
    this.connection = connection;
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.stopAllPolling();
  }
}

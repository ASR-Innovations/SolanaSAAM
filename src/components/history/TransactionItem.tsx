import React from 'react';
import { ExternalLink, ArrowRightLeft, Plus, Minus, Clock, CheckCircle, XCircle } from 'lucide-react';
import type { Transaction } from '../../services/transactionService';
import { formatTokenAmount, formatTimestamp, truncateAddress } from '../../utils/formatting';
import { getExplorerUrl, TRANSACTION_TYPES } from '../../utils/constants';
import { useConfig } from '../../contexts';

interface TransactionItemProps {
  transaction: Transaction;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({ transaction }) => {
  const { network, getTokenByMint } = useConfig();

  const getTransactionIcon = () => {
    switch (transaction.type) {
      case 'swap':
        return <ArrowRightLeft className="w-5 h-5" />;
      case 'add_liquidity':
        return <Plus className="w-5 h-5" />;
      case 'remove_liquidity':
        return <Minus className="w-5 h-5" />;
    }
  };

  const getStatusIcon = () => {
    switch (transaction.status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500 animate-pulse" />;
      case 'confirmed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusText = () => {
    switch (transaction.status) {
      case 'pending':
        return 'Pending';
      case 'confirmed':
        return 'Confirmed';
      case 'failed':
        return 'Failed';
    }
  };

  const getStatusColor = () => {
    switch (transaction.status) {
      case 'pending':
        return 'text-yellow-500';
      case 'confirmed':
        return 'text-green-500';
      case 'failed':
        return 'text-red-500';
    }
  };

  const getTypeLabel = () => {
    switch (transaction.type) {
      case 'swap':
        return TRANSACTION_TYPES.SWAP;
      case 'add_liquidity':
        return TRANSACTION_TYPES.ADD_LIQUIDITY;
      case 'remove_liquidity':
        return TRANSACTION_TYPES.REMOVE_LIQUIDITY;
    }
  };

  const renderTransactionDetails = () => {
    if (transaction.type === 'swap') {
      const tokenIn = getTokenByMint(transaction.tokenIn);
      const tokenOut = getTokenByMint(transaction.tokenOut);

      return (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-text-primary">
            {formatTokenAmount(transaction.amountIn, tokenIn?.decimals || 9)} {tokenIn?.symbol || 'Unknown'}
          </span>
          <ArrowRightLeft className="w-4 h-4 text-text-secondary" />
          <span className="text-text-primary">
            {formatTokenAmount(transaction.amountOut, tokenOut?.decimals || 9)} {tokenOut?.symbol || 'Unknown'}
          </span>
        </div>
      );
    } else {
      const tokenA = getTokenByMint(transaction.tokenA);
      const tokenB = getTokenByMint(transaction.tokenB);

      return (
        <div className="flex flex-col gap-1 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-text-primary">
              {formatTokenAmount(transaction.amountA, tokenA?.decimals || 9)} {tokenA?.symbol || 'Unknown'}
            </span>
            <span className="text-text-secondary">+</span>
            <span className="text-text-primary">
              {formatTokenAmount(transaction.amountB, tokenB?.decimals || 9)} {tokenB?.symbol || 'Unknown'}
            </span>
          </div>
          <div className="text-text-secondary text-xs">
            LP Tokens: {formatTokenAmount(transaction.lpTokens, 9)}
          </div>
        </div>
      );
    }
  };

  const explorerUrl = getExplorerUrl(transaction.signature, network);

  return (
    <div className="bg-surface p-4 rounded-lg hover:bg-surface-hover transition-colors">
      <div className="flex items-start justify-between gap-4">
        {/* Left side - Icon and details */}
        <div className="flex items-start gap-3 flex-1">
          <div className="p-2 bg-background rounded-lg text-primary">
            {getTransactionIcon()}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-text-primary font-medium">{getTypeLabel()}</h3>
              <div className="flex items-center gap-1">
                {getStatusIcon()}
                <span className={`text-xs ${getStatusColor()}`}>
                  {getStatusText()}
                </span>
              </div>
            </div>
            
            {renderTransactionDetails()}
            
            <div className="flex items-center gap-3 mt-2 text-xs text-text-secondary">
              <span>{formatTimestamp(transaction.timestamp)}</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline">{truncateAddress(transaction.signature)}</span>
            </div>
          </div>
        </div>

        {/* Right side - Explorer link */}
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 text-text-secondary hover:text-primary transition-colors"
          title="View on Solana Explorer"
        >
          <ExternalLink className="w-5 h-5" />
        </a>
      </div>
    </div>
  );
};

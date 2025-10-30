import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Token } from '../../types/token';
import { formatTokenAmount, sanitizeNumericInput } from '../../utils/formatting';
import { Modal } from '../common/Modal';

interface TokenInputProps {
  label: string;
  token: Token | null;
  amount: string;
  balance?: string;
  tokens: Token[];
  onTokenSelect: (token: Token) => void;
  onAmountChange: (amount: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  showMaxButton?: boolean;
}

export const TokenInput: React.FC<TokenInputProps> = ({
  label,
  token,
  amount,
  balance,
  tokens,
  onTokenSelect,
  onAmountChange,
  disabled = false,
  readOnly = false,
  showMaxButton = true,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (readOnly) return;
    
    const value = e.target.value;
    
    // Allow empty input
    if (value === '') {
      onAmountChange('');
      return;
    }

    // Sanitize input
    const sanitized = sanitizeNumericInput(value, token?.decimals || 18);
    if (sanitized !== null) {
      onAmountChange(sanitized);
    }
  };

  const handleMaxClick = () => {
    if (balance && token) {
      const formattedBalance = formatTokenAmount(balance, token.decimals);
      onAmountChange(formattedBalance);
    }
  };

  const handleTokenSelect = (selectedToken: Token) => {
    onTokenSelect(selectedToken);
    setIsModalOpen(false);
  };

  const formattedBalance = balance && token 
    ? formatTokenAmount(balance, token.decimals, 6)
    : '0';

  return (
    <div className="space-y-2">
      {/* Label */}
      <div className="flex items-center justify-between px-1">
        <label className="text-sm font-medium text-gray-600">{label}</label>
        {balance && token && (
          <span className="text-sm text-gray-500">
            Balance: {formattedBalance} {token.symbol}
          </span>
        )}
      </div>

      {/* Input Container */}
      <div className="glass-strong rounded-2xl p-4 border border-gray-200 hover:border-purple-300 transition-colors">
        <div className="flex items-center gap-3">
          {/* Token Selector */}
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={disabled}
            className="flex items-center gap-2 px-4 py-2 bg-white/80 hover:bg-white rounded-xl border border-gray-200 hover:border-purple-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {token ? (
              <>
                {token.logoUri && (
                  <img 
                    src={token.logoUri} 
                    alt={token.symbol}
                    className="w-6 h-6 rounded-full"
                  />
                )}
                <span className="font-semibold text-gray-900">{token.symbol}</span>
              </>
            ) : (
              <span className="font-semibold text-gray-500">Select</span>
            )}
            <ChevronDown 
              size={16} 
              className="text-gray-400 group-hover:text-purple-500 transition-colors" 
            />
          </button>

          {/* Amount Input */}
          <div className="flex-1 flex flex-col items-end">
            <input
              type="text"
              inputMode="decimal"
              placeholder="0.0"
              value={amount}
              onChange={handleAmountChange}
              disabled={disabled || !token}
              readOnly={readOnly}
              className="w-full text-right text-2xl font-semibold bg-transparent border-none outline-none text-gray-900 placeholder-gray-300 disabled:cursor-not-allowed"
            />
            {showMaxButton && balance && token && !readOnly && (
              <button
                onClick={handleMaxClick}
                disabled={disabled}
                className="mt-1 text-xs font-medium text-purple-600 hover:text-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                MAX
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Token Selection Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Select a token"
        maxWidth="sm"
      >
        <div className="space-y-2">
          {tokens.map((t) => (
            <button
              key={t.mint}
              onClick={() => handleTokenSelect(t)}
              className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${
                token?.mint === t.mint
                  ? 'bg-purple-50 border-2 border-purple-300'
                  : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
              }`}
            >
              {t.logoUri && (
                <img 
                  src={t.logoUri} 
                  alt={t.symbol}
                  className="w-8 h-8 rounded-full"
                />
              )}
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-900">{t.symbol}</div>
                <div className="text-sm text-gray-500">{t.name}</div>
              </div>
              {balance && token?.mint === t.mint && (
                <div className="text-sm text-gray-600">
                  {formattedBalance}
                </div>
              )}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
};

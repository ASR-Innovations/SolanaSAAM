import React, { useState } from 'react';
import { Settings } from 'lucide-react';
import { Modal } from '../common/Modal';

interface SwapSettingsProps {
  slippage: number;
  onSlippageChange: (slippage: number) => void;
}

const PRESET_SLIPPAGES = [0.1, 0.5, 1.0];
const MIN_SLIPPAGE = 0.1;
const MAX_SLIPPAGE = 5.0;

export const SwapSettings: React.FC<SwapSettingsProps> = ({
  slippage,
  onSlippageChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customSlippage, setCustomSlippage] = useState('');
  const [error, setError] = useState('');

  const handlePresetClick = (value: number) => {
    onSlippageChange(value);
    setCustomSlippage('');
    setError('');
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomSlippage(value);
    setError('');

    if (value === '') {
      return;
    }

    const numValue = parseFloat(value);

    if (isNaN(numValue)) {
      setError('Please enter a valid number');
      return;
    }

    if (numValue < MIN_SLIPPAGE) {
      setError(`Minimum slippage is ${MIN_SLIPPAGE}%`);
      return;
    }

    if (numValue > MAX_SLIPPAGE) {
      setError(`Maximum slippage is ${MAX_SLIPPAGE}%`);
      return;
    }

    onSlippageChange(numValue);
  };

  const isPresetSelected = (value: number) => {
    return slippage === value && customSlippage === '';
  };

  const isCustomActive = customSlippage !== '' || !PRESET_SLIPPAGES.includes(slippage);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 rounded-xl bg-white/80 hover:bg-white border border-gray-200 hover:border-purple-300 transition-all group"
        aria-label="Swap settings"
      >
        <Settings 
          size={20} 
          className="text-gray-600 group-hover:text-purple-600 group-hover:rotate-90 transition-all duration-300" 
        />
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Swap Settings"
        maxWidth="sm"
      >
        <div className="space-y-6">
          {/* Slippage Tolerance Section */}
          <div>
            <div className="mb-3">
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                Slippage Tolerance
              </h3>
              <p className="text-xs text-gray-500">
                Your transaction will revert if the price changes unfavorably by more than this percentage.
              </p>
            </div>

            {/* Preset Buttons */}
            <div className="flex gap-2 mb-3">
              {PRESET_SLIPPAGES.map((value) => (
                <button
                  key={value}
                  onClick={() => handlePresetClick(value)}
                  className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all ${
                    isPresetSelected(value)
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {value}%
                </button>
              ))}
            </div>

            {/* Custom Input */}
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                placeholder="Custom"
                value={customSlippage}
                onChange={handleCustomChange}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all outline-none ${
                  isCustomActive && !error
                    ? 'border-purple-500 bg-purple-50'
                    : error
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 bg-gray-50 focus:border-purple-300'
                }`}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                %
              </span>
            </div>

            {/* Error Message */}
            {error && (
              <p className="mt-2 text-sm text-red-600">{error}</p>
            )}

            {/* Warning for high slippage */}
            {slippage > 1 && !error && (
              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                <p className="text-xs text-yellow-800">
                  <span className="font-semibold">High slippage:</span> Your transaction may be frontrun
                </p>
              </div>
            )}

            {/* Info for low slippage */}
            {slippage < 0.5 && !error && (
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-xs text-blue-800">
                  <span className="font-semibold">Low slippage:</span> Your transaction may fail if price moves
                </p>
              </div>
            )}
          </div>

          {/* Current Settings Summary */}
          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Current slippage tolerance:</span>
              <span className="font-semibold text-gray-900">{slippage}%</span>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

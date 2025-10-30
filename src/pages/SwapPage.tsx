import React from 'react';
import { SwapInterface } from '../components/swap/SwapInterface';

export const SwapPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Swap Tokens
          </h1>
          <p className="text-lg text-gray-600">
            Trade tokens instantly at the best available rates across our liquidity pools
          </p>
        </div>

        {/* Swap Interface */}
        <SwapInterface />
      </div>
    </div>
  );
};

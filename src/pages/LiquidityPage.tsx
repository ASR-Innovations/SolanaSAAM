import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { useWallet } from '@solana/wallet-adapter-react';
import { AddLiquidity } from '../components/liquidity/AddLiquidity';
import { RemoveLiquidity } from '../components/liquidity/RemoveLiquidity';
import { PositionCard } from '../components/liquidity/PositionCard';
import { useLiquidity } from '../hooks/useLiquidity';

type LiquidityTab = 'add' | 'remove';

export const LiquidityPage: React.FC = () => {
  const { connected } = useWallet();
  const [activeTab, setActiveTab] = useState<LiquidityTab>('add');
  const { userPositions, setMode } = useLiquidity();

  const handleTabChange = (tab: LiquidityTab) => {
    setActiveTab(tab);
    setMode(tab === 'add' ? 'add' : 'remove');
  };

  const handleAddFromPosition = () => {
    setActiveTab('add');
    setMode('add');
  };

  const handleRemoveFromPosition = () => {
    setActiveTab('remove');
    setMode('remove');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Liquidity Pools
          </h1>
          <p className="text-lg text-gray-600">
            Provide liquidity to earn trading fees from swaps
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - Add/Remove Liquidity */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => handleTabChange('add')}
                className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'add'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Plus size={20} />
                Add Liquidity
              </button>
              <button
                onClick={() => handleTabChange('remove')}
                className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'remove'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Minus size={20} />
                Remove Liquidity
              </button>
            </div>

            {/* Tab Content */}
            <div>
              {activeTab === 'add' ? <AddLiquidity /> : <RemoveLiquidity />}
            </div>
          </div>

          {/* Sidebar - User Positions */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Your Positions
              </h2>

              {!connected ? (
                <div className="glass-strong p-8 rounded-xl border border-gray-200 text-center">
                  <p className="text-gray-600">
                    Connect your wallet to view your liquidity positions
                  </p>
                </div>
              ) : userPositions.length === 0 ? (
                <div className="glass-strong p-8 rounded-xl border border-gray-200 text-center">
                  <p className="text-gray-600 mb-2">
                    No liquidity positions yet
                  </p>
                  <p className="text-sm text-gray-500">
                    Add liquidity to start earning fees
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userPositions.map((position) => (
                    <PositionCard
                      key={position.pool.poolAddress}
                      position={position}
                      onAddLiquidity={handleAddFromPosition}
                      onRemoveLiquidity={handleRemoveFromPosition}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

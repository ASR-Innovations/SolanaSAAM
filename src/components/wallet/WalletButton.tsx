import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import type { WalletName } from '@solana/wallet-adapter-base';
import { Wallet, LogOut, ChevronDown, Check } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { truncateAddress } from '../../utils/formatting';

export const WalletButton: React.FC = () => {
  const { wallet, disconnect, connecting, connected, publicKey, wallets, select } = useWallet();
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showDisconnectMenu, setShowDisconnectMenu] = useState(false);

  const handleWalletSelect = async (walletName: WalletName) => {
    try {
      select(walletName);
      setShowWalletModal(false);
      // Connection will happen automatically due to autoConnect
    } catch (error) {
      console.error('Error selecting wallet:', error);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnect();
      setShowDisconnectMenu(false);
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
    }
  };

  // Filter to only show supported wallets
  const supportedWallets = wallets.filter(w => 
    ['Phantom', 'Solflare', 'Backpack'].includes(w.adapter.name)
  );

  if (connected && publicKey) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowDisconnectMenu(!showDisconnectMenu)}
          className="flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 rounded-2xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500 shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 group"
        >
          <div className="w-2 h-2 bg-white rounded-full animate-pulse shadow-lg shadow-white/50" />
          <span className="text-white font-semibold">
            {truncateAddress(publicKey.toBase58())}
          </span>
          <ChevronDown size={16} className="text-white/80 group-hover:text-white transition-colors" />
        </button>

        {showDisconnectMenu && (
          <>
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setShowDisconnectMenu(false)}
            />
            <div className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-2xl z-20 overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gradient-to-br from-purple-50 to-indigo-50">
                <p className="text-xs text-gray-600 mb-1 font-medium">Connected with</p>
                <div className="flex items-center gap-2">
                  {wallet?.adapter.icon && (
                    <img 
                      src={wallet.adapter.icon} 
                      alt={wallet.adapter.name}
                      className="w-5 h-5 rounded-lg"
                    />
                  )}
                  <p className="text-sm text-gray-900 font-semibold">{wallet?.adapter.name}</p>
                </div>
                <p className="text-xs text-gray-500 mt-2 font-mono">{truncateAddress(publicKey.toBase58())}</p>
              </div>
              <button
                onClick={handleDisconnect}
                className="w-full flex items-center gap-3 px-4 py-3 text-left text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors group"
              >
                <LogOut size={18} className="text-gray-400 group-hover:text-red-500 transition-colors" />
                <span className="font-medium">Disconnect</span>
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <Button
        variant="gradient"
        size="md"
        onClick={() => setShowWalletModal(true)}
        loading={connecting}
        className="flex items-center gap-2"
      >
        <Wallet size={18} />
        <span>Connect Wallet</span>
      </Button>

      <Modal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        title="Connect Your Wallet"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600 text-sm mb-6">
            Choose your preferred wallet to connect to the DEX and start trading
          </p>

          {supportedWallets.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-8 h-8 text-purple-600" />
              </div>
              <p className="text-gray-700 font-semibold mb-2">No wallets detected</p>
              <p className="text-sm text-gray-500">
                Please install a supported wallet extension
              </p>
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">Phantom</span>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">Solflare</span>
                <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-medium">Backpack</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {supportedWallets.map((w) => (
                <button
                  key={w.adapter.name}
                  onClick={() => handleWalletSelect(w.adapter.name)}
                  disabled={!w.readyState || connecting}
                  className="w-full flex items-center gap-4 p-4 bg-gradient-to-br from-gray-50 to-gray-100/50 hover:from-purple-50 hover:to-indigo-50 border border-gray-200 hover:border-purple-300 rounded-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-purple-500 group relative overflow-hidden"
                >
                  {/* Hover gradient effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {w.adapter.icon && (
                    <div className="relative">
                      <img 
                        src={w.adapter.icon} 
                        alt={w.adapter.name}
                        className="w-10 h-10 rounded-xl shadow-md group-hover:scale-110 transition-transform"
                      />
                    </div>
                  )}
                  <div className="flex-1 text-left relative z-10">
                    <p className="text-gray-900 font-semibold group-hover:text-purple-700 transition-colors">{w.adapter.name}</p>
                    {!w.readyState ? (
                      <p className="text-xs text-gray-500">Not installed</p>
                    ) : (
                      <p className="text-xs text-green-600 font-medium">Ready to connect</p>
                    )}
                  </div>
                  {w.readyState && (
                    <div className="text-gray-400 group-hover:text-purple-600 transition-colors relative z-10">
                      <ChevronDown size={20} className="rotate-[-90deg]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex items-center gap-2 text-xs text-gray-500 justify-center">
              <Check size={14} className="text-green-500" />
              <span>Secure connection • Your keys, your crypto</span>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

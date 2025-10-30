import { useMemo } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import { ConfigProvider } from './contexts/ConfigContext';
import { PoolProvider } from './contexts/PoolContext';
import { Layout } from './components/layout';
import { Card, Button, LoadingSpinner, ErrorMessage } from './components/common';
import { ArrowDownUp, Droplets, TrendingUp, Clock, Zap, Shield, Sparkles } from 'lucide-react';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';

// Swap Page with enhanced UI
function SwapPage() {
  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-8 animate-float">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-full mb-4">
          <Zap className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-semibold text-purple-700">Instant Swaps</span>
        </div>
        <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 bg-clip-text text-transparent">
          Swap Tokens
        </h1>
        <p className="text-gray-600 font-medium">Lightning-fast token swaps on Solana</p>
      </div>
      
      <Card gradient glow className="mb-6">
        <div className="space-y-4">
          {/* From Token */}
          <div>
            <label className="text-sm text-gray-600 mb-2 block font-semibold">From</label>
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-5 border border-gray-200 hover:border-purple-300 transition-all">
              <div className="flex justify-between items-center">
                <input 
                  type="text" 
                  placeholder="0.0" 
                  className="bg-transparent text-3xl text-gray-900 outline-none w-full font-bold placeholder:text-gray-300"
                />
                <Button size="sm" variant="secondary" className="ml-4">
                  <span className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full" />
                    SOL
                  </span>
                </Button>
              </div>
              <p className="text-sm text-gray-500 mt-3 font-medium">Balance: 0.00 SOL</p>
            </div>
          </div>

          {/* Swap Icon */}
          <div className="flex justify-center -my-2 relative z-10">
            <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl p-3 hover:scale-110 transition-transform cursor-pointer shadow-lg shadow-purple-500/30 group">
              <ArrowDownUp className="w-5 h-5 text-white group-hover:rotate-180 transition-transform duration-500" />
            </div>
          </div>

          {/* To Token */}
          <div>
            <label className="text-sm text-gray-600 mb-2 block font-semibold">To</label>
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-5 border border-gray-200 hover:border-purple-300 transition-all">
              <div className="flex justify-between items-center">
                <input 
                  type="text" 
                  placeholder="0.0" 
                  className="bg-transparent text-3xl text-gray-900 outline-none w-full font-bold placeholder:text-gray-300"
                />
                <Button size="sm" variant="secondary" className="ml-4">
                  <span className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full" />
                    USDC
                  </span>
                </Button>
              </div>
              <p className="text-sm text-gray-500 mt-3 font-medium">Balance: 0.00 USDC</p>
            </div>
          </div>

          {/* Swap Button */}
          <Button variant="gradient" className="w-full" size="lg">
            <span className="flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5" />
              Connect Wallet to Swap
            </span>
          </Button>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card padding="small" hover>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <p className="text-sm text-gray-600 font-medium">Exchange Rate</p>
          </div>
          <p className="text-xl font-bold text-gray-900">1 SOL = 142.5 USDC</p>
        </Card>
        <Card padding="small" hover>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-green-600" />
            <p className="text-sm text-gray-600 font-medium">Price Impact</p>
          </div>
          <p className="text-xl font-bold text-green-600">{'<'}0.01%</p>
        </Card>
      </div>
    </div>
  );
}

function LiquidityPage() {
  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-full mb-4">
          <Droplets className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-semibold text-blue-700">Earn Fees</span>
        </div>
        <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-600 bg-clip-text text-transparent">
          Add Liquidity
        </h1>
        <p className="text-gray-600 font-medium">Earn fees by providing liquidity</p>
      </div>
      
      <Card gradient glow>
        <div className="text-center py-16">
          <LoadingSpinner size="lg" />
          <p className="text-gray-600 mt-6 font-medium">Loading available pools...</p>
        </div>
      </Card>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card padding="small" hover className="text-center">
          <p className="text-sm text-gray-600 font-medium mb-2">Your Liquidity</p>
          <p className="text-2xl font-bold text-gray-900">$0.00</p>
        </Card>
        <Card padding="small" hover className="text-center">
          <p className="text-sm text-gray-600 font-medium mb-2">Fees Earned</p>
          <p className="text-2xl font-bold text-green-600">$0.00</p>
        </Card>
        <Card padding="small" hover className="text-center">
          <p className="text-sm text-gray-600 font-medium mb-2">APR</p>
          <p className="text-2xl font-bold text-purple-600">0.00%</p>
        </Card>
      </div>
    </div>
  );
}

function PoolsPage() {
  const pools = [
    { name: 'SOL/USDC', tvl: '$12,345,678', volume: '$2,345,678', apr: '24.5%', change: '+5.2%', color: 'from-purple-500 to-indigo-600' },
    { name: 'SOL/USDT', tvl: '$8,234,567', volume: '$1,234,567', apr: '18.3%', change: '+3.1%', color: 'from-green-500 to-emerald-600' },
    { name: 'USDC/USDT', tvl: '$5,678,901', volume: '$890,123', apr: '12.7%', change: '+1.8%', color: 'from-blue-500 to-cyan-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full mb-4">
            <Droplets className="w-4 h-4 text-indigo-600" />
            <span className="text-sm font-semibold text-indigo-700">Liquidity Pools</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Explore Pools
          </h1>
          <p className="text-gray-600 font-medium">Provide liquidity and earn trading fees</p>
        </div>
        <Button variant="gradient">
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Create Pool
          </span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pools.map((pool) => (
          <Card key={pool.name} hover glow gradient>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 bg-gradient-to-br ${pool.color} rounded-2xl shadow-lg`} />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{pool.name}</h3>
                  <span className="text-sm text-green-600 font-semibold">{pool.change}</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 font-medium">TVL</span>
                <span className="text-sm font-bold text-gray-900">{pool.tvl}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 font-medium">24h Volume</span>
                <span className="text-sm font-bold text-gray-900">{pool.volume}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600 font-medium">APR</span>
                <span className="text-sm font-bold text-purple-600">{pool.apr}</span>
              </div>
            </div>

            <Button variant="primary" className="w-full" size="sm">
              Add Liquidity
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

function HistoryPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full mb-4">
          <Clock className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-semibold text-gray-700">Transaction History</span>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Your Activity
        </h1>
        <p className="text-gray-600 font-medium">View your recent swaps and liquidity operations</p>
      </div>

      <Card gradient glow>
        <ErrorMessage 
          message="Please connect your wallet to view transaction history" 
          variant="warning"
        />
        
        <div className="mt-8 text-center py-12">
          <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Clock className="w-10 h-10 text-gray-400" />
          </div>
          <p className="text-gray-700 font-semibold text-lg mb-2">No transactions yet</p>
          <p className="text-gray-500 mb-6">Start trading to see your activity here</p>
          <Button variant="gradient">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Make Your First Swap
            </span>
          </Button>
        </div>
      </Card>
    </div>
  );
}

function App() {
  // Configure RPC endpoint
  const endpoint = useMemo(() => 'https://api.devnet.solana.com', []);

  // Configure supported wallets (Phantom and Solflare)
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
    ],
    []
  );

  return (
    <BrowserRouter>
      <ConnectionProvider endpoint={endpoint}>
        <WalletProvider wallets={wallets} autoConnect>
          <WalletModalProvider>
            <ConfigProvider>
              <PoolProvider>
                <Layout>
                  <Routes>
                    <Route path="/" element={<SwapPage />} />
                    <Route path="/liquidity" element={<LiquidityPage />} />
                    <Route path="/pools" element={<PoolsPage />} />
                    <Route path="/history" element={<HistoryPage />} />
                  </Routes>
                </Layout>
              </PoolProvider>
            </ConfigProvider>
          </WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </BrowserRouter>
  );
}

export default App;

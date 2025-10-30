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
import { TransactionProvider } from './contexts/TransactionContext';
import { Layout } from './components/layout';
import { SwapPage, LiquidityPage, PoolsPage, HistoryPage, NotFoundPage } from './pages';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';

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
                <TransactionProvider>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<SwapPage />} />
                      <Route path="/liquidity" element={<LiquidityPage />} />
                      <Route path="/pools" element={<PoolsPage />} />
                      <Route path="/history" element={<HistoryPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Layout>
                </TransactionProvider>
              </PoolProvider>
            </ConfigProvider>
          </WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </BrowserRouter>
  );
}

export default App;

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import BigNumber from 'bignumber.js';
import type { Token } from '../types/token';
import type { Pool } from '../types/pool';
import { LiquidityService, type LiquidityPosition } from '../services/liquidityService';
import { WalletService } from '../services/walletService';
import { useConfig } from '../contexts/ConfigContext';
import { usePool } from '../contexts/PoolContext';
import { useTransactions } from '../contexts/TransactionContext';
import { parseTokenAmount } from '../utils/formatting';

type LiquidityMode = 'add' | 'remove';

interface LiquidityState {
  mode: LiquidityMode;
  tokenA: Token | null;
  tokenB: Token | null;
  selectedPool: Pool | null;
  amountA: string;
  amountB: string;
  lpTokenAmount: string;
  expectedLpTokens: string;
  expectedTokenA: string;
  expectedTokenB: string;
  balanceA: string;
  balanceB: string;
  lpBalance: string;
  userPositions: LiquidityPosition[];
  loading: boolean;
  error: string | null;
  txSignature: string | null;
}

export function useLiquidity() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const config = useConfig();
  const { pools, refreshPools } = usePool();
  const { addTransaction } = useTransactions();

  const [state, setState] = useState<LiquidityState>({
    mode: 'add',
    tokenA: null,
    tokenB: null,
    selectedPool: null,
    amountA: '',
    amountB: '',
    lpTokenAmount: '',
    expectedLpTokens: '',
    expectedTokenA: '',
    expectedTokenB: '',
    balanceA: '0',
    balanceB: '0',
    lpBalance: '0',
    userPositions: [],
    loading: false,
    error: null,
    txSignature: null,
  });

  // Initialize services
  const liquidityService = useMemo(
    () => new LiquidityService(connection, config.programId),
    [connection, config.programId]
  );

  const walletService = useMemo(
    () => new WalletService(connection),
    [connection]
  );

  // Fetch user positions when wallet connects
  useEffect(() => {
    const fetchPositions = async () => {
      if (!wallet.publicKey) {
        setState((prev) => ({ ...prev, userPositions: [] }));
        return;
      }

      try {
        const positions = await liquidityService.getUserPositions(
          wallet.publicKey.toBase58(),
          config.pools
        );
        setState((prev) => ({ ...prev, userPositions: positions }));
      } catch (error) {
        console.error('Error fetching user positions:', error);
      }
    };

    fetchPositions();
  }, [wallet.publicKey, liquidityService, config.pools, pools]);

  // Fetch token balances when wallet or tokens change
  useEffect(() => {
    const fetchBalances = async () => {
      if (!wallet.publicKey) {
        setState((prev) => ({ ...prev, balanceA: '0', balanceB: '0', lpBalance: '0' }));
        return;
      }

      try {
        if (state.tokenA) {
          const balanceA = await walletService.getTokenBalance(
            wallet.publicKey.toBase58(),
            state.tokenA
          );
          setState((prev) => ({
            ...prev,
            balanceA: balanceA?.balance || '0',
          }));
        }

        if (state.tokenB) {
          const balanceB = await walletService.getTokenBalance(
            wallet.publicKey.toBase58(),
            state.tokenB
          );
          setState((prev) => ({
            ...prev,
            balanceB: balanceB?.balance || '0',
          }));
        }

        // Fetch LP token balance if pool is selected
        if (state.selectedPool) {
          const position = state.userPositions.find(
            (p) => p.pool.poolAddress === state.selectedPool?.poolAddress
          );
          setState((prev) => ({
            ...prev,
            lpBalance: position?.lpTokenBalance || '0',
          }));
        }
      } catch (error) {
        console.error('Error fetching balances:', error);
      }
    };

    fetchBalances();
  }, [wallet.publicKey, state.tokenA, state.tokenB, state.selectedPool, state.userPositions, walletService]);

  // Calculate amounts for adding liquidity
  useEffect(() => {
    if (state.mode !== 'add' || !state.selectedPool || !state.tokenA || !state.tokenB) {
      return;
    }

    const calculateAddLiquidity = async () => {
      try {
        // Get total LP supply
        const totalLpSupply = await liquidityService['getLpTokenSupply'](
          state.selectedPool!.poolTokenMint
        );

        // If amountA is set, calculate amountB
        if (state.amountA && state.amountA !== '0') {
          const amountASmallest = parseTokenAmount(state.amountA, state.tokenA!.decimals);
          const isTokenA = state.selectedPool!.tokenA === state.tokenA!.mint;

          const { amountB, lpTokens } = liquidityService.calculateLiquidityAmounts(
            state.selectedPool!,
            amountASmallest,
            isTokenA,
            totalLpSupply
          );

          // Convert to UI format
          const amountBBN = new BigNumber(amountB);
          const divisorB = new BigNumber(10).pow(state.tokenB!.decimals);
          const amountBUI = amountBBN.dividedBy(divisorB).toFixed();

          const lpTokensBN = new BigNumber(lpTokens);
          const divisorLP = new BigNumber(10).pow(9); // LP tokens typically have 9 decimals
          const lpTokensUI = lpTokensBN.dividedBy(divisorLP).toFixed();

          setState((prev) => ({
            ...prev,
            amountB: amountBUI,
            expectedLpTokens: lpTokensUI,
            error: null,
          }));
        }
        // If amountB is set, calculate amountA
        else if (state.amountB && state.amountB !== '0') {
          const amountBSmallest = parseTokenAmount(state.amountB, state.tokenB!.decimals);
          const isTokenA = state.selectedPool!.tokenB === state.tokenA!.mint;

          const { amountA, lpTokens } = liquidityService.calculateLiquidityAmounts(
            state.selectedPool!,
            amountBSmallest,
            !isTokenA,
            totalLpSupply
          );

          // Convert to UI format
          const amountABN = new BigNumber(amountA);
          const divisorA = new BigNumber(10).pow(state.tokenA!.decimals);
          const amountAUI = amountABN.dividedBy(divisorA).toFixed();

          const lpTokensBN = new BigNumber(lpTokens);
          const divisorLP = new BigNumber(10).pow(9);
          const lpTokensUI = lpTokensBN.dividedBy(divisorLP).toFixed();

          setState((prev) => ({
            ...prev,
            amountA: amountAUI,
            expectedLpTokens: lpTokensUI,
            error: null,
          }));
        } else {
          setState((prev) => ({
            ...prev,
            expectedLpTokens: '',
          }));
        }
      } catch (error) {
        console.error('Error calculating liquidity amounts:', error);
      }
    };

    calculateAddLiquidity();
  }, [state.mode, state.selectedPool, state.amountA, state.amountB, state.tokenA, state.tokenB, liquidityService]);

  // Calculate amounts for removing liquidity
  useEffect(() => {
    if (state.mode !== 'remove' || !state.selectedPool || !state.tokenA || !state.tokenB) {
      return;
    }

    const calculateRemoveLiquidity = async () => {
      if (!state.lpTokenAmount || state.lpTokenAmount === '0') {
        setState((prev) => ({
          ...prev,
          expectedTokenA: '',
          expectedTokenB: '',
        }));
        return;
      }

      try {
        // Get total LP supply
        const totalLpSupply = await liquidityService['getLpTokenSupply'](
          state.selectedPool!.poolTokenMint
        );

        const lpTokenAmountSmallest = parseTokenAmount(state.lpTokenAmount, 9); // LP tokens have 9 decimals

        const { amountA, amountB } = liquidityService.calculateRemoveLiquidityAmounts(
          state.selectedPool!,
          lpTokenAmountSmallest,
          totalLpSupply
        );

        // Determine which amount corresponds to which token
        const isTokenAFirst = state.selectedPool!.tokenA === state.tokenA!.mint;
        const tokenAAmount = isTokenAFirst ? amountA : amountB;
        const tokenBAmount = isTokenAFirst ? amountB : amountA;

        // Convert to UI format
        const tokenABN = new BigNumber(tokenAAmount);
        const divisorA = new BigNumber(10).pow(state.tokenA!.decimals);
        const tokenAUI = tokenABN.dividedBy(divisorA).toFixed();

        const tokenBBN = new BigNumber(tokenBAmount);
        const divisorB = new BigNumber(10).pow(state.tokenB!.decimals);
        const tokenBUI = tokenBBN.dividedBy(divisorB).toFixed();

        setState((prev) => ({
          ...prev,
          expectedTokenA: tokenAUI,
          expectedTokenB: tokenBUI,
          error: null,
        }));
      } catch (error) {
        console.error('Error calculating remove liquidity amounts:', error);
      }
    };

    calculateRemoveLiquidity();
  }, [state.mode, state.selectedPool, state.lpTokenAmount, state.tokenA, state.tokenB, liquidityService]);

  // Set mode
  const setMode = useCallback((mode: LiquidityMode) => {
    setState((prev) => ({
      ...prev,
      mode,
      amountA: '',
      amountB: '',
      lpTokenAmount: '',
      expectedLpTokens: '',
      expectedTokenA: '',
      expectedTokenB: '',
      error: null,
      txSignature: null,
    }));
  }, []);

  // Set token A
  const setTokenA = useCallback((token: Token) => {
    setState((prev) => ({
      ...prev,
      tokenA: token,
      tokenB: prev.tokenB?.mint === token.mint ? null : prev.tokenB,
      selectedPool: null,
      amountA: '',
      amountB: '',
    }));
  }, []);

  // Set token B
  const setTokenB = useCallback((token: Token) => {
    setState((prev) => ({
      ...prev,
      tokenB: token,
      tokenA: prev.tokenA?.mint === token.mint ? null : prev.tokenA,
      selectedPool: null,
      amountA: '',
      amountB: '',
    }));
  }, []);

  // Set selected pool
  const setSelectedPool = useCallback((pool: Pool) => {
    setState((prev) => ({
      ...prev,
      selectedPool: pool,
      amountA: '',
      amountB: '',
      lpTokenAmount: '',
    }));
  }, []);

  // Set amount A
  const setAmountA = useCallback((amount: string) => {
    setState((prev) => ({ ...prev, amountA: amount }));
  }, []);

  // Set amount B
  const setAmountB = useCallback((amount: string) => {
    setState((prev) => ({ ...prev, amountB: amount }));
  }, []);

  // Set LP token amount
  const setLpTokenAmount = useCallback((amount: string) => {
    setState((prev) => ({ ...prev, lpTokenAmount: amount }));
  }, []);

  // Get available pools for selected token pair
  const getAvailablePools = useCallback((): Pool[] => {
    if (!state.tokenA || !state.tokenB) {
      return [];
    }

    return config.pools.filter(
      (pool) =>
        (pool.tokenA === state.tokenA!.mint && pool.tokenB === state.tokenB!.mint) ||
        (pool.tokenA === state.tokenB!.mint && pool.tokenB === state.tokenA!.mint)
    );
  }, [state.tokenA, state.tokenB, config.pools]);

  // Execute add liquidity
  const executeAddLiquidity = useCallback(async () => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      setState((prev) => ({ ...prev, error: 'Please connect your wallet' }));
      return;
    }

    if (!state.tokenA || !state.tokenB || !state.selectedPool) {
      setState((prev) => ({ ...prev, error: 'Please select tokens and pool' }));
      return;
    }

    if (!state.amountA || state.amountA === '0' || !state.amountB || state.amountB === '0') {
      setState((prev) => ({ ...prev, error: 'Please enter amounts' }));
      return;
    }

    // Check balances
    const amountASmallest = parseTokenAmount(state.amountA, state.tokenA.decimals);
    const amountBSmallest = parseTokenAmount(state.amountB, state.tokenB.decimals);

    if (new BigNumber(amountASmallest).isGreaterThan(state.balanceA)) {
      setState((prev) => ({ ...prev, error: `Insufficient ${state.tokenA!.symbol} balance` }));
      return;
    }

    if (new BigNumber(amountBSmallest).isGreaterThan(state.balanceB)) {
      setState((prev) => ({ ...prev, error: `Insufficient ${state.tokenB!.symbol} balance` }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null, txSignature: null }));

    try {
      // Determine which amount is for which token in the pool
      const isTokenAFirst = state.selectedPool.tokenA === state.tokenA.mint;
      const poolAmountA = isTokenAFirst ? amountASmallest : amountBSmallest;
      const poolAmountB = isTokenAFirst ? amountBSmallest : amountASmallest;

      const signature = await liquidityService.addLiquidity(
        wallet,
        state.selectedPool,
        poolAmountA,
        poolAmountB
      );

      // Save transaction to history
      addTransaction({
        signature,
        type: 'add_liquidity',
        tokenA: state.tokenA.mint,
        tokenB: state.tokenB.mint,
        amountA: amountASmallest,
        amountB: amountBSmallest,
        lpTokens: parseTokenAmount(state.expectedLpTokens, 9),
        timestamp: Date.now(),
        status: 'pending',
      });

      setState((prev) => ({
        ...prev,
        loading: false,
        txSignature: signature,
        amountA: '',
        amountB: '',
        expectedLpTokens: '',
      }));

      // Refresh pools and positions
      await refreshPools();
    } catch (error) {
      console.error('Add liquidity failed:', error);
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Add liquidity failed',
      }));
    }
  }, [wallet, state, liquidityService, refreshPools, addTransaction]);

  // Execute remove liquidity
  const executeRemoveLiquidity = useCallback(async () => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      setState((prev) => ({ ...prev, error: 'Please connect your wallet' }));
      return;
    }

    if (!state.selectedPool) {
      setState((prev) => ({ ...prev, error: 'Please select a pool' }));
      return;
    }

    if (!state.lpTokenAmount || state.lpTokenAmount === '0') {
      setState((prev) => ({ ...prev, error: 'Please enter LP token amount' }));
      return;
    }

    // Check LP balance
    const lpTokenAmountSmallest = parseTokenAmount(state.lpTokenAmount, 9);
    if (new BigNumber(lpTokenAmountSmallest).isGreaterThan(state.lpBalance)) {
      setState((prev) => ({ ...prev, error: 'Insufficient LP token balance' }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null, txSignature: null }));

    try {
      const signature = await liquidityService.removeLiquidity(
        wallet,
        state.selectedPool,
        lpTokenAmountSmallest
      );

      // Save transaction to history
      addTransaction({
        signature,
        type: 'remove_liquidity',
        tokenA: state.tokenA!.mint,
        tokenB: state.tokenB!.mint,
        amountA: parseTokenAmount(state.expectedTokenA, state.tokenA!.decimals),
        amountB: parseTokenAmount(state.expectedTokenB, state.tokenB!.decimals),
        lpTokens: lpTokenAmountSmallest,
        timestamp: Date.now(),
        status: 'pending',
      });

      setState((prev) => ({
        ...prev,
        loading: false,
        txSignature: signature,
        lpTokenAmount: '',
        expectedTokenA: '',
        expectedTokenB: '',
      }));

      // Refresh pools and positions
      await refreshPools();
    } catch (error) {
      console.error('Remove liquidity failed:', error);
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Remove liquidity failed',
      }));
    }
  }, [wallet, state, liquidityService, refreshPools, addTransaction]);

  // Clear error
  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  // Clear transaction
  const clearTransaction = useCallback(() => {
    setState((prev) => ({ ...prev, txSignature: null }));
  }, []);

  return {
    // State
    mode: state.mode,
    tokenA: state.tokenA,
    tokenB: state.tokenB,
    selectedPool: state.selectedPool,
    amountA: state.amountA,
    amountB: state.amountB,
    lpTokenAmount: state.lpTokenAmount,
    expectedLpTokens: state.expectedLpTokens,
    expectedTokenA: state.expectedTokenA,
    expectedTokenB: state.expectedTokenB,
    balanceA: state.balanceA,
    balanceB: state.balanceB,
    lpBalance: state.lpBalance,
    userPositions: state.userPositions,
    loading: state.loading,
    error: state.error,
    txSignature: state.txSignature,

    // Actions
    setMode,
    setTokenA,
    setTokenB,
    setSelectedPool,
    setAmountA,
    setAmountB,
    setLpTokenAmount,
    getAvailablePools,
    executeAddLiquidity,
    executeRemoveLiquidity,
    clearError,
    clearTransaction,

    // Computed
    isAddValid:
      !!state.tokenA &&
      !!state.tokenB &&
      !!state.selectedPool &&
      !!state.amountA &&
      state.amountA !== '0' &&
      !!state.amountB &&
      state.amountB !== '0' &&
      new BigNumber(parseTokenAmount(state.amountA, state.tokenA.decimals)).isLessThanOrEqualTo(
        state.balanceA
      ) &&
      new BigNumber(parseTokenAmount(state.amountB, state.tokenB.decimals)).isLessThanOrEqualTo(
        state.balanceB
      ),
    isRemoveValid:
      !!state.selectedPool &&
      !!state.lpTokenAmount &&
      state.lpTokenAmount !== '0' &&
      new BigNumber(parseTokenAmount(state.lpTokenAmount, 9)).isLessThanOrEqualTo(state.lpBalance),
  };
}

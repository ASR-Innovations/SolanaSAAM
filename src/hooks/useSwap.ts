import { useState, useCallback, useEffect, useMemo } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import BigNumber from 'bignumber.js';
import type { Token } from '../types/token';
import type { Pool } from '../types/pool';
import { SwapService } from '../services/swapService';
import { WalletService } from '../services/walletService';
import { useConfig } from '../contexts/ConfigContext';
import { usePool } from '../contexts/PoolContext';
import { useTransactions } from '../contexts/TransactionContext';
import { parseTokenAmount } from '../utils/formatting';
import { FEES } from '../utils/constants';

interface SwapState {
  tokenIn: Token | null;
  tokenOut: Token | null;
  amountIn: string;
  amountOut: string;
  slippage: number;
  priceImpact: number;
  selectedPool: Pool | null;
  balanceIn: string;
  balanceOut: string;
  loading: boolean;
  error: string | null;
  txSignature: string | null;
}

export function useSwap() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const config = useConfig();
  const { getOptimalPool, refreshPools } = usePool();
  const { addTransaction } = useTransactions();

  const [state, setState] = useState<SwapState>({
    tokenIn: null,
    tokenOut: null,
    amountIn: '',
    amountOut: '',
    slippage: 0.5, // Default 0.5%
    priceImpact: 0,
    selectedPool: null,
    balanceIn: '0',
    balanceOut: '0',
    loading: false,
    error: null,
    txSignature: null,
  });

  // Initialize services
  const swapService = useMemo(
    () => new SwapService(connection, config.programId),
    [connection, config.programId]
  );

  const walletService = useMemo(
    () => new WalletService(connection),
    [connection]
  );

  // Fetch token balances when wallet or tokens change
  useEffect(() => {
    const fetchBalances = async () => {
      if (!wallet.publicKey) {
        setState((prev) => ({ ...prev, balanceIn: '0', balanceOut: '0' }));
        return;
      }

      try {
        if (state.tokenIn) {
          const balanceIn = await walletService.getTokenBalance(
            wallet.publicKey.toBase58(),
            state.tokenIn
          );
          setState((prev) => ({
            ...prev,
            balanceIn: balanceIn?.balance || '0',
          }));
        }

        if (state.tokenOut) {
          const balanceOut = await walletService.getTokenBalance(
            wallet.publicKey.toBase58(),
            state.tokenOut
          );
          setState((prev) => ({
            ...prev,
            balanceOut: balanceOut?.balance || '0',
          }));
        }
      } catch (error) {
        console.error('Error fetching balances:', error);
      }
    };

    fetchBalances();
  }, [wallet.publicKey, state.tokenIn, state.tokenOut, walletService]);

  // Calculate output amount when input changes
  useEffect(() => {
    const calculateOutput = () => {
      if (!state.tokenIn || !state.tokenOut || !state.amountIn || state.amountIn === '0') {
        setState((prev) => ({
          ...prev,
          amountOut: '',
          priceImpact: 0,
          selectedPool: null,
        }));
        return;
      }

      try {
        // Get optimal pool for this swap
        const pool = getOptimalPool(
          state.tokenIn.mint,
          state.tokenOut.mint,
          parseTokenAmount(state.amountIn, state.tokenIn.decimals)
        );

        if (!pool) {
          setState((prev) => ({
            ...prev,
            error: 'No pool found for this token pair',
            amountOut: '',
            priceImpact: 0,
            selectedPool: null,
          }));
          return;
        }

        // Determine reserves based on token direction
        const isTokenAInput = pool.tokenA === state.tokenIn.mint;
        const reserveIn = isTokenAInput ? pool.liquidityA : pool.liquidityB;
        const reserveOut = isTokenAInput ? pool.liquidityB : pool.liquidityA;

        // Convert input amount to smallest units
        const amountInSmallest = parseTokenAmount(state.amountIn, state.tokenIn.decimals);

        // Calculate swap output
        const { outputAmount, priceImpact } = swapService.calculateSwapOutput(
          amountInSmallest,
          reserveIn,
          reserveOut,
          FEES.POOL_FEE_PERCENT
        );

        // Convert output to UI format
        const outputBN = new BigNumber(outputAmount);
        const divisor = new BigNumber(10).pow(state.tokenOut.decimals);
        const amountOutUI = outputBN.dividedBy(divisor).toFixed();

        setState((prev) => ({
          ...prev,
          amountOut: amountOutUI,
          priceImpact,
          selectedPool: pool,
          error: null,
        }));
      } catch (error) {
        console.error('Error calculating swap output:', error);
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : 'Failed to calculate output',
          amountOut: '',
          priceImpact: 0,
        }));
      }
    };

    calculateOutput();
  }, [state.tokenIn, state.tokenOut, state.amountIn, getOptimalPool, swapService]);

  // Set token in
  const setTokenIn = useCallback((token: Token) => {
    setState((prev) => ({
      ...prev,
      tokenIn: token,
      // If same as tokenOut, swap them
      tokenOut: prev.tokenOut?.mint === token.mint ? prev.tokenIn : prev.tokenOut,
    }));
  }, []);

  // Set token out
  const setTokenOut = useCallback((token: Token) => {
    setState((prev) => ({
      ...prev,
      tokenOut: token,
      // If same as tokenIn, swap them
      tokenIn: prev.tokenIn?.mint === token.mint ? prev.tokenOut : prev.tokenIn,
    }));
  }, []);

  // Set amount in
  const setAmountIn = useCallback((amount: string) => {
    setState((prev) => ({ ...prev, amountIn: amount }));
  }, []);

  // Set slippage
  const setSlippage = useCallback((slippage: number) => {
    setState((prev) => ({ ...prev, slippage }));
  }, []);

  // Swap token positions
  const swapTokens = useCallback(() => {
    setState((prev) => ({
      ...prev,
      tokenIn: prev.tokenOut,
      tokenOut: prev.tokenIn,
      amountIn: '',
      amountOut: '',
      balanceIn: prev.balanceOut,
      balanceOut: prev.balanceIn,
    }));
  }, []);

  // Execute swap
  const executeSwap = useCallback(async () => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      setState((prev) => ({ ...prev, error: 'Please connect your wallet' }));
      return;
    }

    if (!state.tokenIn || !state.tokenOut || !state.selectedPool) {
      setState((prev) => ({ ...prev, error: 'Invalid swap parameters' }));
      return;
    }

    if (!state.amountIn || state.amountIn === '0') {
      setState((prev) => ({ ...prev, error: 'Please enter an amount' }));
      return;
    }

    // Check balance
    const amountInSmallest = parseTokenAmount(state.amountIn, state.tokenIn.decimals);
    if (new BigNumber(amountInSmallest).isGreaterThan(state.balanceIn)) {
      setState((prev) => ({ ...prev, error: 'Insufficient balance' }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null, txSignature: null }));

    try {
      const amountOutSmallest = parseTokenAmount(state.amountOut, state.tokenOut.decimals);

      const signature = await swapService.executeSwap(
        wallet,
        state.selectedPool,
        state.tokenIn.mint,
        state.tokenOut.mint,
        amountInSmallest,
        amountOutSmallest,
        state.slippage
      );

      // Save transaction to history
      addTransaction({
        signature,
        type: 'swap',
        tokenIn: state.tokenIn.mint,
        tokenOut: state.tokenOut.mint,
        amountIn: amountInSmallest,
        amountOut: amountOutSmallest,
        timestamp: Date.now(),
        status: 'pending',
      });

      setState((prev) => ({
        ...prev,
        loading: false,
        txSignature: signature,
        amountIn: '',
        amountOut: '',
      }));

      // Refresh pools and balances
      await refreshPools();
    } catch (error) {
      console.error('Swap failed:', error);
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Swap failed',
      }));
    }
  }, [wallet, state, swapService, refreshPools, addTransaction]);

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
    tokenIn: state.tokenIn,
    tokenOut: state.tokenOut,
    amountIn: state.amountIn,
    amountOut: state.amountOut,
    slippage: state.slippage,
    priceImpact: state.priceImpact,
    selectedPool: state.selectedPool,
    balanceIn: state.balanceIn,
    balanceOut: state.balanceOut,
    loading: state.loading,
    error: state.error,
    txSignature: state.txSignature,

    // Actions
    setTokenIn,
    setTokenOut,
    setAmountIn,
    setSlippage,
    swapTokens,
    executeSwap,
    clearError,
    clearTransaction,

    // Computed
    isValid:
      !!state.tokenIn &&
      !!state.tokenOut &&
      !!state.amountIn &&
      state.amountIn !== '0' &&
      !!state.selectedPool &&
      new BigNumber(parseTokenAmount(state.amountIn, state.tokenIn.decimals)).isLessThanOrEqualTo(
        state.balanceIn
      ),
  };
}

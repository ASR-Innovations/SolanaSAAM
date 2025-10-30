import { Connection, PublicKey, Transaction, TransactionInstruction } from '@solana/web3.js';
import type { WalletContextState } from '@solana/wallet-adapter-react';
import BigNumber from 'bignumber.js';
import type { Pool } from '../types/pool';
import { calculateSwapOutput, calculateMinimumOutput } from '../utils/calculations';
import { FEES, ERROR_MESSAGES } from '../utils/constants';

/**
 * Service for managing swap operations
 */
export class SwapService {
  private connection: Connection;
  private programId: PublicKey;

  constructor(connection: Connection, programId: string) {
    this.connection = connection;
    this.programId = new PublicKey(programId);
  }

  /**
   * Calculate output amount for a given input using constant product formula
   * @param inputAmount - Amount of input token
   * @param reserveIn - Reserve of input token in pool
   * @param reserveOut - Reserve of output token in pool
   * @param feePercent - Fee percentage (default: 0.3%)
   * @returns Object containing output amount, price impact, and fee
   */
  calculateSwapOutput(
    inputAmount: string,
    reserveIn: string,
    reserveOut: string,
    feePercent: number = FEES.POOL_FEE_PERCENT
  ): { outputAmount: string; priceImpact: number; fee: string } {
    return calculateSwapOutput(inputAmount, reserveIn, reserveOut, feePercent);
  }

  /**
   * Select optimal pool for swap based on available liquidity and best output
   * @param pools - Array of pools for the token pair
   * @param tokenIn - Input token mint address
   * @param tokenOut - Output token mint address
   * @param amountIn - Input amount
   * @returns Optimal pool or null if none found
   */
  selectOptimalPool(
    pools: Pool[],
    tokenIn: string,
    tokenOut: string,
    amountIn: string
  ): Pool | null {
    if (pools.length === 0) {
      return null;
    }

    let bestPool: Pool | null = null;
    let bestOutput = new BigNumber(0);

    for (const pool of pools) {
      // Determine which token is input and which is output
      const isTokenAInput = pool.tokenA === tokenIn;
      const reserveIn = isTokenAInput ? pool.liquidityA : pool.liquidityB;
      const reserveOut = isTokenAInput ? pool.liquidityB : pool.liquidityA;

      // Skip pools with insufficient liquidity
      if (new BigNumber(reserveIn).isZero() || new BigNumber(reserveOut).isZero()) {
        continue;
      }

      try {
        const { outputAmount } = this.calculateSwapOutput(
          amountIn,
          reserveIn,
          reserveOut
        );

        const output = new BigNumber(outputAmount);

        // Select pool with highest output
        if (output.isGreaterThan(bestOutput)) {
          bestOutput = output;
          bestPool = pool;
        }
      } catch (error) {
        console.warn(`Error calculating output for pool ${pool.poolAddress}:`, error);
        continue;
      }
    }

    return bestPool;
  }

  /**
   * Execute swap transaction
   * @param wallet - Wallet context state
   * @param pool - Pool to use for swap
   * @param tokenIn - Input token mint address
   * @param tokenOut - Output token mint address
   * @param amountIn - Input amount (in smallest units)
   * @param minAmountOut - Minimum output amount (in smallest units)
   * @param slippage - Slippage tolerance percentage
   * @returns Transaction signature
   */
  async executeSwap(
    wallet: WalletContextState,
    pool: Pool,
    tokenIn: string,
    tokenOut: string,
    amountIn: string,
    minAmountOut: string,
    slippage: number
  ): Promise<string> {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error(ERROR_MESSAGES.WALLET_NOT_CONNECTED);
    }

    // Determine token direction
    const isTokenAInput = pool.tokenA === tokenIn;
    const reserveIn = isTokenAInput ? pool.liquidityA : pool.liquidityB;
    const reserveOut = isTokenAInput ? pool.liquidityB : pool.liquidityA;

    // Calculate expected output
    const { outputAmount } = this.calculateSwapOutput(amountIn, reserveIn, reserveOut);

    // Calculate minimum output with slippage
    const calculatedMinOutput = calculateMinimumOutput(outputAmount, slippage);

    // Use the more conservative minimum (user-specified or calculated)
    const finalMinOutput = BigNumber.max(minAmountOut, calculatedMinOutput).toFixed(0);

    // Build swap instruction
    const swapInstruction = await this.buildSwapInstruction(
      wallet.publicKey,
      pool,
      tokenIn,
      tokenOut,
      amountIn,
      finalMinOutput
    );

    // Create and send transaction
    const transaction = new Transaction().add(swapInstruction);
    transaction.feePayer = wallet.publicKey;

    // Get recent blockhash
    const { blockhash, lastValidBlockHeight } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;

    // Sign transaction
    const signedTransaction = await wallet.signTransaction(transaction);

    // Send transaction
    const signature = await this.connection.sendRawTransaction(
      signedTransaction.serialize(),
      {
        skipPreflight: false,
        preflightCommitment: 'confirmed',
      }
    );

    // Confirm transaction
    await this.connection.confirmTransaction(
      {
        signature,
        blockhash,
        lastValidBlockHeight,
      },
      'confirmed'
    );

    return signature;
  }

  /**
   * Build swap instruction (placeholder - actual implementation depends on program interface)
   * @param userPublicKey - User's public key
   * @param pool - Pool to use for swap
   * @param tokenIn - Input token mint address
   * @param tokenOut - Output token mint address
   * @param amountIn - Input amount
   * @param minAmountOut - Minimum output amount
   * @returns Transaction instruction
   */
  private async buildSwapInstruction(
    userPublicKey: PublicKey,
    pool: Pool,
    tokenIn: string,
    tokenOut: string,
    amountIn: string,
    minAmountOut: string
  ): Promise<TransactionInstruction> {
    // This is a placeholder implementation
    // The actual instruction building depends on the specific program interface
    // You would need to:
    // 1. Get or create user token accounts for input and output tokens
    // 2. Build the instruction data according to the program's instruction format
    // 3. Include all required accounts (pool, token accounts, authority, etc.)

    const isTokenAInput = pool.tokenA === tokenIn;

    // Example instruction structure (adjust based on actual program)
    const keys = [
      { pubkey: new PublicKey(pool.poolAddress), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(pool.authority), isSigner: false, isWritable: false },
      { pubkey: new PublicKey(pool.tokenAccountA), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(pool.tokenAccountB), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(pool.feeAccount), isSigner: false, isWritable: true },
      { pubkey: userPublicKey, isSigner: true, isWritable: false },
      // Add user token accounts here
    ];

    // Build instruction data (this is program-specific)
    const data = Buffer.from([
      // Instruction discriminator for swap
      // Amount in
      // Minimum amount out
      // Direction (A to B or B to A)
    ]);

    return new TransactionInstruction({
      keys,
      programId: this.programId,
      data,
    });
  }

  /**
   * Simulate swap to check if it will succeed
   * @param wallet - Wallet context state
   * @param pool - Pool to use for swap
   * @param tokenIn - Input token mint address
   * @param tokenOut - Output token mint address
   * @param amountIn - Input amount
   * @param minAmountOut - Minimum output amount
   * @returns True if simulation succeeds
   */
  async simulateSwap(
    wallet: WalletContextState,
    pool: Pool,
    tokenIn: string,
    tokenOut: string,
    amountIn: string,
    minAmountOut: string
  ): Promise<boolean> {
    if (!wallet.publicKey) {
      return false;
    }

    try {
      const instruction = await this.buildSwapInstruction(
        wallet.publicKey,
        pool,
        tokenIn,
        tokenOut,
        amountIn,
        minAmountOut
      );

      const transaction = new Transaction().add(instruction);
      transaction.feePayer = wallet.publicKey;

      const { blockhash } = await this.connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;

      const simulation = await this.connection.simulateTransaction(transaction);

      return simulation.value.err === null;
    } catch (error) {
      console.error('Swap simulation failed:', error);
      return false;
    }
  }

  /**
   * Update connection instance
   * @param connection - New connection instance
   */
  updateConnection(connection: Connection): void {
    this.connection = connection;
  }
}


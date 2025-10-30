import { Connection, PublicKey, Transaction, TransactionInstruction } from '@solana/web3.js';
import { getAccount, getAssociatedTokenAddress } from '@solana/spl-token';
import type { WalletContextState } from '@solana/wallet-adapter-react';
import BigNumber from 'bignumber.js';
import type { Pool } from '../types/pool';
import {
  calculateLiquidityAmounts,
  calculateRemoveLiquidityAmounts,
} from '../utils/calculations';
import { ERROR_MESSAGES } from '../utils/constants';

export interface LiquidityPosition {
  pool: Pool;
  lpTokenBalance: string;
  sharePercent: number;
  tokenAAmount: string;
  tokenBAmount: string;
}

/**
 * Service for managing liquidity operations
 */
export class LiquidityService {
  private connection: Connection;
  private programId: PublicKey;

  constructor(connection: Connection, programId: string) {
    this.connection = connection;
    this.programId = new PublicKey(programId);
  }

  /**
   * Calculate required token amounts for adding liquidity proportionally
   * @param pool - Pool to add liquidity to
   * @param tokenAmount - Amount of one token being added
   * @param isTokenA - Whether the amount is for token A (true) or token B (false)
   * @param totalLpSupply - Total supply of LP tokens
   * @returns Object containing amounts for both tokens and LP tokens to receive
   */
  calculateLiquidityAmounts(
    pool: Pool,
    tokenAmount: string,
    isTokenA: boolean,
    totalLpSupply: string
  ): { amountA: string; amountB: string; lpTokens: string } {
    return calculateLiquidityAmounts(
      tokenAmount,
      isTokenA,
      pool.liquidityA,
      pool.liquidityB,
      totalLpSupply
    );
  }

  /**
   * Add liquidity to a pool
   * @param wallet - Wallet context state
   * @param pool - Pool to add liquidity to
   * @param amountA - Amount of token A to add (in smallest units)
   * @param amountB - Amount of token B to add (in smallest units)
   * @returns Transaction signature
   */
  async addLiquidity(
    wallet: WalletContextState,
    pool: Pool,
    amountA: string,
    amountB: string
  ): Promise<string> {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error(ERROR_MESSAGES.WALLET_NOT_CONNECTED);
    }

    // Validate amounts
    if (new BigNumber(amountA).isLessThanOrEqualTo(0) || new BigNumber(amountB).isLessThanOrEqualTo(0)) {
      throw new Error(ERROR_MESSAGES.INVALID_AMOUNT);
    }

    // Build add liquidity instruction
    const addLiquidityInstruction = await this.buildAddLiquidityInstruction(
      wallet.publicKey,
      pool,
      amountA,
      amountB
    );

    // Create and send transaction
    const transaction = new Transaction().add(addLiquidityInstruction);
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
   * Remove liquidity from a pool
   * @param wallet - Wallet context state
   * @param pool - Pool to remove liquidity from
   * @param lpTokenAmount - Amount of LP tokens to burn (in smallest units)
   * @returns Transaction signature
   */
  async removeLiquidity(
    wallet: WalletContextState,
    pool: Pool,
    lpTokenAmount: string
  ): Promise<string> {
    if (!wallet.publicKey || !wallet.signTransaction) {
      throw new Error(ERROR_MESSAGES.WALLET_NOT_CONNECTED);
    }

    // Validate amount
    if (new BigNumber(lpTokenAmount).isLessThanOrEqualTo(0)) {
      throw new Error(ERROR_MESSAGES.INVALID_AMOUNT);
    }

    // Build remove liquidity instruction
    const removeLiquidityInstruction = await this.buildRemoveLiquidityInstruction(
      wallet.publicKey,
      pool,
      lpTokenAmount
    );

    // Create and send transaction
    const transaction = new Transaction().add(removeLiquidityInstruction);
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
   * Get user's liquidity positions across all pools
   * @param walletAddress - User's wallet address
   * @param pools - Array of pools to check
   * @returns Array of liquidity positions
   */
  async getUserPositions(
    walletAddress: string,
    pools: Pool[]
  ): Promise<LiquidityPosition[]> {
    const positions: LiquidityPosition[] = [];
    const userPubkey = new PublicKey(walletAddress);

    for (const pool of pools) {
      try {
        // Get user's LP token account
        const lpTokenMint = new PublicKey(pool.poolTokenMint);
        const userLpTokenAccount = await getAssociatedTokenAddress(
          lpTokenMint,
          userPubkey
        );

        // Fetch LP token balance
        const lpTokenAccountInfo = await getAccount(this.connection, userLpTokenAccount);
        const lpTokenBalance = lpTokenAccountInfo.amount.toString();

        // Skip if no balance
        if (new BigNumber(lpTokenBalance).isZero()) {
          continue;
        }

        // Get total LP supply
        const totalLpSupply = await this.getLpTokenSupply(pool.poolTokenMint);

        // Calculate share percentage
        const sharePercent = new BigNumber(lpTokenBalance)
          .dividedBy(totalLpSupply)
          .multipliedBy(100)
          .toNumber();

        // Calculate underlying token amounts
        const { amountA, amountB } = calculateRemoveLiquidityAmounts(
          lpTokenBalance,
          totalLpSupply,
          pool.liquidityA,
          pool.liquidityB
        );

        positions.push({
          pool,
          lpTokenBalance,
          sharePercent,
          tokenAAmount: amountA,
          tokenBAmount: amountB,
        });
      } catch (error) {
        // Account doesn't exist or other error - skip this pool
        console.debug(`No position found for pool ${pool.poolAddress}:`, error);
        continue;
      }
    }

    return positions;
  }

  /**
   * Calculate token amounts to receive when removing liquidity
   * @param pool - Pool to remove liquidity from
   * @param lpTokenAmount - Amount of LP tokens to burn
   * @param totalLpSupply - Total supply of LP tokens
   * @returns Object containing amounts of both tokens to receive
   */
  calculateRemoveLiquidityAmounts(
    pool: Pool,
    lpTokenAmount: string,
    totalLpSupply: string
  ): { amountA: string; amountB: string } {
    return calculateRemoveLiquidityAmounts(
      lpTokenAmount,
      totalLpSupply,
      pool.liquidityA,
      pool.liquidityB
    );
  }

  /**
   * Get LP token total supply for a pool
   * @param poolTokenMint - Pool token mint address
   * @returns Total supply as string
   */
  private async getLpTokenSupply(poolTokenMint: string): Promise<string> {
    try {
      const mintPubkey = new PublicKey(poolTokenMint);
      const mintInfo = await this.connection.getTokenSupply(mintPubkey);
      return mintInfo.value.amount;
    } catch (error) {
      console.error(`Error fetching LP token supply for ${poolTokenMint}:`, error);
      return '0';
    }
  }

  /**
   * Build add liquidity instruction (placeholder - actual implementation depends on program interface)
   * @param userPublicKey - User's public key
   * @param pool - Pool to add liquidity to
   * @param amountA - Amount of token A
   * @param amountB - Amount of token B
   * @returns Transaction instruction
   */
  private async buildAddLiquidityInstruction(
    userPublicKey: PublicKey,
    pool: Pool,
    amountA: string,
    amountB: string
  ): Promise<TransactionInstruction> {
    // This is a placeholder implementation
    // The actual instruction building depends on the specific program interface
    // You would need to:
    // 1. Get or create user token accounts for both tokens
    // 2. Get or create user LP token account
    // 3. Build the instruction data according to the program's instruction format
    // 4. Include all required accounts

    const keys = [
      { pubkey: new PublicKey(pool.poolAddress), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(pool.authority), isSigner: false, isWritable: false },
      { pubkey: new PublicKey(pool.tokenAccountA), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(pool.tokenAccountB), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(pool.poolTokenMint), isSigner: false, isWritable: true },
      { pubkey: userPublicKey, isSigner: true, isWritable: false },
      // Add user token accounts here
    ];

    // Build instruction data (this is program-specific)
    const data = Buffer.from([
      // Instruction discriminator for add liquidity
      // Amount A
      // Amount B
    ]);

    return new TransactionInstruction({
      keys,
      programId: this.programId,
      data,
    });
  }

  /**
   * Build remove liquidity instruction (placeholder - actual implementation depends on program interface)
   * @param userPublicKey - User's public key
   * @param pool - Pool to remove liquidity from
   * @param lpTokenAmount - Amount of LP tokens to burn
   * @returns Transaction instruction
   */
  private async buildRemoveLiquidityInstruction(
    userPublicKey: PublicKey,
    pool: Pool,
    lpTokenAmount: string
  ): Promise<TransactionInstruction> {
    // This is a placeholder implementation
    // The actual instruction building depends on the specific program interface

    const keys = [
      { pubkey: new PublicKey(pool.poolAddress), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(pool.authority), isSigner: false, isWritable: false },
      { pubkey: new PublicKey(pool.tokenAccountA), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(pool.tokenAccountB), isSigner: false, isWritable: true },
      { pubkey: new PublicKey(pool.poolTokenMint), isSigner: false, isWritable: true },
      { pubkey: userPublicKey, isSigner: true, isWritable: false },
      // Add user token accounts here
    ];

    // Build instruction data (this is program-specific)
    const data = Buffer.from([
      // Instruction discriminator for remove liquidity
      // LP token amount
    ]);

    return new TransactionInstruction({
      keys,
      programId: this.programId,
      data,
    });
  }

  /**
   * Update connection instance
   * @param connection - New connection instance
   */
  updateConnection(connection: Connection): void {
    this.connection = connection;
  }
}


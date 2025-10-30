import { Connection, PublicKey } from '@solana/web3.js';
import { getAccount } from '@solana/spl-token';
import type { Pool, PoolWithMetadata } from '../types/pool';
import { calculateTVL, calculateExchangeRate } from '../utils/calculations';
import { getTokenByMint } from '../config/poolConfig';

/**
 * Service for managing pool data and operations
 */
export class PoolService {
  private connection: Connection;

  constructor(connection: Connection) {
    this.connection = connection;
  }

  /**
   * Fetch current pool reserves from on-chain token accounts
   * @param pool - Pool configuration
   * @returns Object containing reserve amounts for both tokens
   */
  async getPoolReserves(pool: Pool): Promise<{ reserveA: string; reserveB: string }> {
    try {
      const tokenAccountAPubkey = new PublicKey(pool.tokenAccountA);
      const tokenAccountBPubkey = new PublicKey(pool.tokenAccountB);

      // Fetch token account data
      const [accountAInfo, accountBInfo] = await Promise.all([
        getAccount(this.connection, tokenAccountAPubkey),
        getAccount(this.connection, tokenAccountBPubkey),
      ]);

      return {
        reserveA: accountAInfo.amount.toString(),
        reserveB: accountBInfo.amount.toString(),
      };
    } catch (error) {
      console.error(`Error fetching reserves for pool ${pool.poolAddress}:`, error);
      // Return stored liquidity values as fallback
      return {
        reserveA: pool.liquidityA,
        reserveB: pool.liquidityB,
      };
    }
  }

  /**
   * Fetch all pools data with metadata including TVL and exchange rates
   * @param pools - Array of pool configurations
   * @param tokenPrices - Optional map of token symbols to USD prices
   * @returns Array of pools with metadata
   */
  async fetchPoolsData(
    pools: Pool[],
    tokenPrices?: Record<string, number>
  ): Promise<PoolWithMetadata[]> {
    const poolsWithMetadata: PoolWithMetadata[] = [];

    // Default token prices (mock prices for devnet)
    const prices = tokenPrices || {
      USDC: 1.0,
      USDT: 1.0,
      SOL: 100.0,
      ETH: 2500.0,
    };

    // Fetch reserves for all pools in parallel
    const reservesPromises = pools.map((pool) => this.getPoolReserves(pool));
    const reservesResults = await Promise.allSettled(reservesPromises);

    for (let i = 0; i < pools.length; i++) {
      const pool = pools[i];
      const reservesResult = reservesResults[i];

      let reserveA = pool.liquidityA;
      let reserveB = pool.liquidityB;

      if (reservesResult.status === 'fulfilled') {
        reserveA = reservesResult.value.reserveA;
        reserveB = reservesResult.value.reserveB;
      }

      // Get token information
      const tokenA = getTokenByMint(pool.tokenA);
      const tokenB = getTokenByMint(pool.tokenB);

      if (!tokenA || !tokenB) {
        console.warn(`Token not found for pool ${pool.poolAddress}`);
        continue;
      }

      // Calculate TVL
      const tvlUsd = this.calculateTVL(
        reserveA,
        reserveB,
        prices[tokenA.symbol] || 0,
        prices[tokenB.symbol] || 0,
        tokenA.decimals,
        tokenB.decimals
      );

      // Calculate exchange rate
      const exchangeRate = calculateExchangeRate(
        reserveA,
        reserveB,
        tokenA.decimals,
        tokenB.decimals
      );

      poolsWithMetadata.push({
        ...pool,
        liquidityA: reserveA,
        liquidityB: reserveB,
        tvlUsd,
        exchangeRate,
      });
    }

    return poolsWithMetadata;
  }

  /**
   * Calculate Total Value Locked (TVL) in USD for a pool
   * @param reserveA - Reserve amount of token A (in smallest units)
   * @param reserveB - Reserve amount of token B (in smallest units)
   * @param priceA - USD price of token A
   * @param priceB - USD price of token B
   * @param decimalsA - Decimals for token A
   * @param decimalsB - Decimals for token B
   * @returns TVL in USD
   */
  calculateTVL(
    reserveA: string,
    reserveB: string,
    priceA: number,
    priceB: number,
    decimalsA: number,
    decimalsB: number
  ): number {
    return calculateTVL(reserveA, reserveB, priceA, priceB, decimalsA, decimalsB);
  }

  /**
   * Get LP token total supply for a pool
   * @param poolTokenMint - Pool token mint address
   * @returns Total supply as string
   */
  async getLpTokenSupply(poolTokenMint: string): Promise<string> {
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
   * Update connection instance
   * @param connection - New connection instance
   */
  updateConnection(connection: Connection): void {
    this.connection = connection;
  }
}


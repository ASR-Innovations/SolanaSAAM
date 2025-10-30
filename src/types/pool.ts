export interface Pool {
  poolAddress: string;
  tokenA: string;
  tokenB: string;
  tokenASymbol: string;
  tokenBSymbol: string;
  liquidityA: string;
  liquidityB: string;
  shardNumber: number;
  authority: string;
  poolTokenMint: string;
  feeAccount: string;
  tokenAccountA: string;
  tokenAccountB: string;
  deployedAt: string;
}

export interface PoolWithMetadata extends Pool {
  tvlUsd: number;
  exchangeRate: number;
  volume24h?: number;
}

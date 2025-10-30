export interface SwapTransaction {
  signature: string;
  type: 'swap';
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  amountOut: string;
  timestamp: number;
  status: 'pending' | 'confirmed' | 'failed';
}

export interface LiquidityTransaction {
  signature: string;
  type: 'add_liquidity' | 'remove_liquidity';
  tokenA: string;
  tokenB: string;
  amountA: string;
  amountB: string;
  lpTokens: string;
  timestamp: number;
  status: 'pending' | 'confirmed' | 'failed';
}

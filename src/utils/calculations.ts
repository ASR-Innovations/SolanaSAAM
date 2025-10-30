import BigNumber from 'bignumber.js';

// Configure BigNumber for precise decimal calculations
BigNumber.config({
  DECIMAL_PLACES: 20,
  ROUNDING_MODE: BigNumber.ROUND_DOWN,
  EXPONENTIAL_AT: [-20, 20],
});

/**
 * Calculate swap output amount using constant product formula (x * y = k)
 * with fee deduction
 * 
 * @param inputAmount - Amount of input token
 * @param reserveIn - Reserve of input token in pool
 * @param reserveOut - Reserve of output token in pool
 * @param feePercent - Fee percentage (e.g., 0.3 for 0.3%)
 * @returns Object containing output amount, price impact, and fee
 */
export function calculateSwapOutput(
  inputAmount: string,
  reserveIn: string,
  reserveOut: string,
  feePercent: number
): { outputAmount: string; priceImpact: number; fee: string } {
  const amountIn = new BigNumber(inputAmount);
  const resIn = new BigNumber(reserveIn);
  const resOut = new BigNumber(reserveOut);
  const fee = new BigNumber(feePercent).dividedBy(100);

  // Calculate fee amount
  const feeAmount = amountIn.multipliedBy(fee);
  
  // Amount after fee deduction
  const amountInAfterFee = amountIn.minus(feeAmount);

  // Constant product formula: (x + Δx) * (y - Δy) = x * y
  // Δy = (y * Δx) / (x + Δx)
  const numerator = resOut.multipliedBy(amountInAfterFee);
  const denominator = resIn.plus(amountInAfterFee);
  const outputAmount = numerator.dividedBy(denominator);

  // Calculate price impact
  // Price impact = |1 - (actual_rate / expected_rate)| * 100
  const expectedRate = resOut.dividedBy(resIn);
  const actualRate = outputAmount.dividedBy(amountIn);
  const priceImpact = new BigNumber(1)
    .minus(actualRate.dividedBy(expectedRate))
    .abs()
    .multipliedBy(100)
    .toNumber();

  return {
    outputAmount: outputAmount.toFixed(),
    priceImpact,
    fee: feeAmount.toFixed(),
  };
}

/**
 * Calculate required token amounts for adding liquidity proportionally
 * 
 * @param tokenAmount - Amount of one token being added
 * @param isTokenA - Whether the amount is for token A (true) or token B (false)
 * @param reserveA - Current reserve of token A in pool
 * @param reserveB - Current reserve of token B in pool
 * @param totalLpSupply - Total supply of LP tokens
 * @returns Object containing amounts for both tokens and LP tokens to receive
 */
export function calculateLiquidityAmounts(
  tokenAmount: string,
  isTokenA: boolean,
  reserveA: string,
  reserveB: string,
  totalLpSupply: string
): { amountA: string; amountB: string; lpTokens: string } {
  const amount = new BigNumber(tokenAmount);
  const resA = new BigNumber(reserveA);
  const resB = new BigNumber(reserveB);
  const lpSupply = new BigNumber(totalLpSupply);

  let amountA: BigNumber;
  let amountB: BigNumber;

  if (isTokenA) {
    // User specified token A amount, calculate token B
    amountA = amount;
    amountB = amount.multipliedBy(resB).dividedBy(resA);
  } else {
    // User specified token B amount, calculate token A
    amountB = amount;
    amountA = amount.multipliedBy(resA).dividedBy(resB);
  }

  // Calculate LP tokens to mint
  // LP tokens = (amountA / reserveA) * totalLpSupply
  // or LP tokens = (amountB / reserveB) * totalLpSupply
  // Both should give the same result for proportional deposits
  const lpTokens = lpSupply.isZero()
    ? amountA.multipliedBy(amountB).sqrt() // Initial liquidity: sqrt(amountA * amountB)
    : amountA.multipliedBy(lpSupply).dividedBy(resA);

  return {
    amountA: amountA.toFixed(),
    amountB: amountB.toFixed(),
    lpTokens: lpTokens.toFixed(),
  };
}

/**
 * Calculate token amounts to receive when removing liquidity
 * 
 * @param lpTokenAmount - Amount of LP tokens to burn
 * @param totalLpSupply - Total supply of LP tokens
 * @param reserveA - Current reserve of token A in pool
 * @param reserveB - Current reserve of token B in pool
 * @returns Object containing amounts of both tokens to receive
 */
export function calculateRemoveLiquidityAmounts(
  lpTokenAmount: string,
  totalLpSupply: string,
  reserveA: string,
  reserveB: string
): { amountA: string; amountB: string } {
  const lpAmount = new BigNumber(lpTokenAmount);
  const lpSupply = new BigNumber(totalLpSupply);
  const resA = new BigNumber(reserveA);
  const resB = new BigNumber(reserveB);

  // Calculate share of pool
  const share = lpAmount.dividedBy(lpSupply);

  // Calculate token amounts based on share
  const amountA = resA.multipliedBy(share);
  const amountB = resB.multipliedBy(share);

  return {
    amountA: amountA.toFixed(),
    amountB: amountB.toFixed(),
  };
}

/**
 * Calculate Total Value Locked (TVL) in USD for a pool
 * 
 * @param reserveA - Reserve amount of token A
 * @param reserveB - Reserve amount of token B
 * @param priceA - USD price of token A
 * @param priceB - USD price of token B
 * @param decimalsA - Decimals for token A
 * @param decimalsB - Decimals for token B
 * @returns TVL in USD
 */
export function calculateTVL(
  reserveA: string,
  reserveB: string,
  priceA: number,
  priceB: number,
  decimalsA: number,
  decimalsB: number
): number {
  const resA = new BigNumber(reserveA).dividedBy(new BigNumber(10).pow(decimalsA));
  const resB = new BigNumber(reserveB).dividedBy(new BigNumber(10).pow(decimalsB));

  const valueA = resA.multipliedBy(priceA);
  const valueB = resB.multipliedBy(priceB);

  return valueA.plus(valueB).toNumber();
}

/**
 * Calculate exchange rate between two tokens in a pool
 * 
 * @param reserveA - Reserve amount of token A
 * @param reserveB - Reserve amount of token B
 * @param decimalsA - Decimals for token A
 * @param decimalsB - Decimals for token B
 * @returns Exchange rate (how much of token B per 1 token A)
 */
export function calculateExchangeRate(
  reserveA: string,
  reserveB: string,
  decimalsA: number,
  decimalsB: number
): number {
  const resA = new BigNumber(reserveA).dividedBy(new BigNumber(10).pow(decimalsA));
  const resB = new BigNumber(reserveB).dividedBy(new BigNumber(10).pow(decimalsB));

  if (resA.isZero()) return 0;

  return resB.dividedBy(resA).toNumber();
}

/**
 * Calculate user's share of a pool
 * 
 * @param userLpTokens - User's LP token balance
 * @param totalLpSupply - Total supply of LP tokens
 * @returns Share percentage (0-100)
 */
export function calculatePoolShare(
  userLpTokens: string,
  totalLpSupply: string
): number {
  const userTokens = new BigNumber(userLpTokens);
  const totalSupply = new BigNumber(totalLpSupply);

  if (totalSupply.isZero()) return 0;

  return userTokens.dividedBy(totalSupply).multipliedBy(100).toNumber();
}

/**
 * Calculate minimum output amount with slippage tolerance
 * 
 * @param outputAmount - Expected output amount
 * @param slippagePercent - Slippage tolerance percentage (e.g., 0.5 for 0.5%)
 * @returns Minimum output amount after slippage
 */
export function calculateMinimumOutput(
  outputAmount: string,
  slippagePercent: number
): string {
  const output = new BigNumber(outputAmount);
  const slippage = new BigNumber(slippagePercent).dividedBy(100);
  
  const minOutput = output.multipliedBy(new BigNumber(1).minus(slippage));
  
  return minOutput.toFixed(0, BigNumber.ROUND_DOWN);
}

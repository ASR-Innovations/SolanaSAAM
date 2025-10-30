/**
 * Application-wide constants for the Solana DEX Frontend
 */

// Fee Configuration
export const FEES = {
  POOL_FEE_PERCENT: 0.3, // 0.3% pool trading fee
  NETWORK_FEE_LAMPORTS: 5000, // Estimated Solana network fee in lamports
} as const;

// Slippage Configuration
export const SLIPPAGE = {
  MIN: 0.1, // Minimum slippage tolerance: 0.1%
  MAX: 5.0, // Maximum slippage tolerance: 5%
  DEFAULT: 0.5, // Default slippage tolerance: 0.5%
  PRESETS: [0.1, 0.5, 1.0, 3.0], // Common slippage presets
} as const;

// Price Impact Thresholds
export const PRICE_IMPACT = {
  LOW: 1.0, // < 1% is considered low impact (green)
  MEDIUM: 3.0, // 1-3% is considered medium impact (yellow)
  HIGH: 5.0, // > 3% is considered high impact (red)
  WARNING: 5.0, // Show warning if impact exceeds this threshold
} as const;

// Refresh Intervals (in milliseconds)
export const REFRESH_INTERVALS = {
  POOL_DATA: 10000, // Refresh pool data every 10 seconds
  TOKEN_BALANCES: 5000, // Refresh token balances every 5 seconds
  TRANSACTION_STATUS: 2000, // Poll transaction status every 2 seconds
} as const;

// Transaction Timeouts (in milliseconds)
export const TIMEOUTS = {
  TRANSACTION_CONFIRMATION: 60000, // Wait up to 60 seconds for transaction confirmation
  RPC_REQUEST: 30000, // RPC request timeout: 30 seconds
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  WALLET_NOT_CONNECTED: 'Please connect your wallet to continue',
  INSUFFICIENT_BALANCE: 'Insufficient balance for this transaction',
  INSUFFICIENT_LIQUIDITY: 'Insufficient liquidity in the pool',
  SLIPPAGE_EXCEEDED: 'Transaction failed due to slippage tolerance exceeded',
  TRANSACTION_FAILED: 'Transaction failed. Please try again',
  TRANSACTION_TIMEOUT: 'Transaction timed out. Please check your wallet',
  RPC_ERROR: 'Network error. Please check your connection and try again',
  INVALID_INPUT: 'Please enter a valid amount',
  INVALID_AMOUNT: 'Amount must be greater than zero',
  AMOUNT_TOO_SMALL: 'Amount is too small for this transaction',
  AMOUNT_TOO_LARGE: 'Amount exceeds available balance',
  POOL_NOT_FOUND: 'Pool not found for this token pair',
  TOKEN_NOT_FOUND: 'Token not found',
  PRICE_IMPACT_HIGH: 'Price impact is very high. Consider reducing your trade size',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  WALLET_CONNECTED: 'Wallet connected successfully',
  SWAP_SUCCESS: 'Swap completed successfully',
  ADD_LIQUIDITY_SUCCESS: 'Liquidity added successfully',
  REMOVE_LIQUIDITY_SUCCESS: 'Liquidity removed successfully',
  TRANSACTION_SUBMITTED: 'Transaction submitted. Waiting for confirmation...',
} as const;

// Transaction Status Labels
export const TRANSACTION_STATUS = {
  PENDING: 'Pending',
  CONFIRMING: 'Confirming',
  CONFIRMED: 'Confirmed',
  FAILED: 'Failed',
  TIMEOUT: 'Timeout',
} as const;

// Transaction Type Labels
export const TRANSACTION_TYPES = {
  SWAP: 'Swap',
  ADD_LIQUIDITY: 'Add Liquidity',
  REMOVE_LIQUIDITY: 'Remove Liquidity',
} as const;

// UI Constants
export const UI = {
  MAX_POOL_CARDS_PER_PAGE: 12,
  MAX_TRANSACTION_HISTORY: 50,
  DEBOUNCE_DELAY: 300, // Debounce delay for input handlers (ms)
  TOAST_DURATION: 5000, // Toast notification duration (ms)
} as const;

// Validation Limits
export const VALIDATION = {
  MIN_SWAP_AMOUNT: '0.000001', // Minimum swap amount
  MAX_DECIMALS_INPUT: 18, // Maximum decimal places for input
  ADDRESS_LENGTH: 44, // Solana address length (base58)
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  TRANSACTION_HISTORY: 'dex_transaction_history',
  SLIPPAGE_PREFERENCE: 'dex_slippage_preference',
  THEME_PREFERENCE: 'dex_theme_preference',
} as const;

// Network Configuration
export const NETWORK = {
  DEVNET: 'devnet',
  MAINNET: 'mainnet-beta',
  TESTNET: 'testnet',
} as const;

// Solana Explorer URLs
export const EXPLORER_URLS = {
  [NETWORK.DEVNET]: 'https://explorer.solana.com',
  [NETWORK.MAINNET]: 'https://explorer.solana.com',
  [NETWORK.TESTNET]: 'https://explorer.solana.com',
} as const;

/**
 * Get Solana Explorer URL for a transaction
 * @param signature - Transaction signature
 * @param network - Network name
 * @returns Full explorer URL
 */
export function getExplorerUrl(signature: string, network: string = NETWORK.DEVNET): string {
  const baseUrl = EXPLORER_URLS[network as keyof typeof EXPLORER_URLS] || EXPLORER_URLS[NETWORK.DEVNET];
  const cluster = network === NETWORK.MAINNET ? '' : `?cluster=${network}`;
  return `${baseUrl}/tx/${signature}${cluster}`;
}

/**
 * Get Solana Explorer URL for an address
 * @param address - Wallet or token address
 * @param network - Network name
 * @returns Full explorer URL
 */
export function getAddressExplorerUrl(address: string, network: string = NETWORK.DEVNET): string {
  const baseUrl = EXPLORER_URLS[network as keyof typeof EXPLORER_URLS] || EXPLORER_URLS[NETWORK.DEVNET];
  const cluster = network === NETWORK.MAINNET ? '' : `?cluster=${network}`;
  return `${baseUrl}/address/${address}${cluster}`;
}

// Color codes for price impact
export const PRICE_IMPACT_COLORS = {
  LOW: '#10b981', // green
  MEDIUM: '#f59e0b', // yellow/orange
  HIGH: '#ef4444', // red
} as const;

/**
 * Get color for price impact percentage
 * @param priceImpact - Price impact percentage
 * @returns Color code
 */
export function getPriceImpactColor(priceImpact: number): string {
  if (priceImpact < PRICE_IMPACT.LOW) {
    return PRICE_IMPACT_COLORS.LOW;
  } else if (priceImpact < PRICE_IMPACT.MEDIUM) {
    return PRICE_IMPACT_COLORS.MEDIUM;
  } else {
    return PRICE_IMPACT_COLORS.HIGH;
  }
}

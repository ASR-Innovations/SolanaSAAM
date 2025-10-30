import BigNumber from 'bignumber.js';

/**
 * Format token amount with proper decimals
 * 
 * @param amount - Raw token amount (in smallest unit)
 * @param decimals - Number of decimals for the token
 * @param displayDecimals - Number of decimals to display (optional)
 * @returns Formatted token amount string
 */
export function formatTokenAmount(
  amount: string | number,
  decimals: number,
  displayDecimals?: number
): string {
  const bn = new BigNumber(amount);
  const divisor = new BigNumber(10).pow(decimals);
  const formatted = bn.dividedBy(divisor);

  if (displayDecimals !== undefined) {
    return formatted.toFixed(displayDecimals);
  }

  // Auto-format based on size
  if (formatted.isGreaterThanOrEqualTo(1000)) {
    return formatted.toFixed(2);
  } else if (formatted.isGreaterThanOrEqualTo(1)) {
    return formatted.toFixed(4);
  } else if (formatted.isGreaterThan(0)) {
    return formatted.toFixed(6);
  }

  return '0';
}

/**
 * Format token amount for display with compact notation for large numbers
 * 
 * @param amount - Token amount
 * @param decimals - Number of decimals for the token
 * @returns Formatted string with K, M, B suffixes for large numbers
 */
export function formatTokenAmountCompact(
  amount: string | number,
  decimals: number
): string {
  const bn = new BigNumber(amount);
  const divisor = new BigNumber(10).pow(decimals);
  const formatted = bn.dividedBy(divisor);

  const absValue = formatted.abs();

  if (absValue.isGreaterThanOrEqualTo(1_000_000_000)) {
    return formatted.dividedBy(1_000_000_000).toFixed(2) + 'B';
  } else if (absValue.isGreaterThanOrEqualTo(1_000_000)) {
    return formatted.dividedBy(1_000_000).toFixed(2) + 'M';
  } else if (absValue.isGreaterThanOrEqualTo(1_000)) {
    return formatted.dividedBy(1_000).toFixed(2) + 'K';
  }

  return formatTokenAmount(amount, decimals);
}

/**
 * Truncate wallet address to show first 4 and last 4 characters
 * 
 * @param address - Full wallet address
 * @returns Truncated address (e.g., "AbCd...XyZ1")
 */
export function truncateAddress(address: string): string {
  if (!address || address.length < 8) {
    return address;
  }

  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

/**
 * Format USD value with proper currency formatting
 * 
 * @param value - USD value
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted USD string (e.g., "$1,234.56")
 */
export function formatUSD(value: number, decimals: number = 2): string {
  if (value === 0) return '$0.00';

  const absValue = Math.abs(value);
  
  // For very large numbers, use compact notation
  if (absValue >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(2)}B`;
  } else if (absValue >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  } else if (absValue >= 1_000) {
    return `$${(value / 1_000).toFixed(2)}K`;
  }

  // Standard formatting with commas
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format percentage value
 * 
 * @param value - Percentage value (e.g., 0.5 for 0.5%)
 * @param decimals - Number of decimal places (default: 2)
 * @param includeSign - Whether to include + sign for positive values
 * @returns Formatted percentage string (e.g., "0.50%")
 */
export function formatPercentage(
  value: number,
  decimals: number = 2,
  includeSign: boolean = false
): string {
  const sign = includeSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Format date/time for transaction timestamps
 * 
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted date string (e.g., "Jan 15, 2024 10:30 AM")
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Format relative time (e.g., "2 minutes ago")
 * 
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Relative time string
 */
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (minutes > 0) {
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else {
    return 'Just now';
  }
}

/**
 * Format number with commas for thousands separator
 * 
 * @param value - Number to format
 * @param decimals - Number of decimal places
 * @returns Formatted number string (e.g., "1,234.56")
 */
export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Parse user input to token amount in smallest unit
 * 
 * @param input - User input string
 * @param decimals - Number of decimals for the token
 * @returns Token amount in smallest unit
 */
export function parseTokenAmount(input: string, decimals: number): string {
  if (!input || input === '') return '0';
  
  const bn = new BigNumber(input);
  const multiplier = new BigNumber(10).pow(decimals);
  
  return bn.multipliedBy(multiplier).toFixed(0, BigNumber.ROUND_DOWN);
}

/**
 * Validate and sanitize numeric input
 * 
 * @param input - User input string
 * @param maxDecimals - Maximum number of decimal places allowed
 * @returns Sanitized input string or null if invalid
 */
export function sanitizeNumericInput(
  input: string,
  maxDecimals: number = 18
): string | null {
  // Remove any non-numeric characters except decimal point
  const cleaned = input.replace(/[^\d.]/g, '');
  
  // Check for multiple decimal points
  const decimalCount = (cleaned.match(/\./g) || []).length;
  if (decimalCount > 1) return null;
  
  // Check decimal places
  const parts = cleaned.split('.');
  if (parts.length === 2 && parts[1].length > maxDecimals) {
    return `${parts[0]}.${parts[1].slice(0, maxDecimals)}`;
  }
  
  return cleaned;
}

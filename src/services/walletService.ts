import { Connection, PublicKey } from '@solana/web3.js';
import {
  getAccount,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import BigNumber from 'bignumber.js';
import type { Token } from '../types/token';

export interface TokenBalance {
  token: Token;
  balance: string;
  uiBalance: string;
  tokenAccount: string;
}

/**
 * Service for managing wallet operations and token accounts
 */
export class WalletService {
  private connection: Connection;

  constructor(connection: Connection) {
    this.connection = connection;
  }

  /**
   * Get token balances for a wallet address
   * @param walletAddress - User's wallet address
   * @param tokens - Array of tokens to check balances for
   * @returns Array of token balances
   */
  async getTokenBalances(
    walletAddress: string,
    tokens: Token[]
  ): Promise<TokenBalance[]> {
    const balances: TokenBalance[] = [];
    const userPubkey = new PublicKey(walletAddress);

    for (const token of tokens) {
      try {
        const tokenMint = new PublicKey(token.mint);
        const tokenAccount = await getAssociatedTokenAddress(
          tokenMint,
          userPubkey
        );

        // Fetch token account info
        const accountInfo = await getAccount(this.connection, tokenAccount);
        const balance = accountInfo.amount.toString();

        // Calculate UI balance (human-readable)
        const uiBalance = new BigNumber(balance)
          .dividedBy(new BigNumber(10).pow(token.decimals))
          .toFixed();

        balances.push({
          token,
          balance,
          uiBalance,
          tokenAccount: tokenAccount.toBase58(),
        });
      } catch (error) {
        // Account doesn't exist - balance is 0
        balances.push({
          token,
          balance: '0',
          uiBalance: '0',
          tokenAccount: '',
        });
      }
    }

    return balances;
  }

  /**
   * Get balance for a specific token
   * @param walletAddress - User's wallet address
   * @param token - Token to check balance for
   * @returns Token balance or null if account doesn't exist
   */
  async getTokenBalance(
    walletAddress: string,
    token: Token
  ): Promise<TokenBalance | null> {
    try {
      const userPubkey = new PublicKey(walletAddress);
      const tokenMint = new PublicKey(token.mint);
      const tokenAccount = await getAssociatedTokenAddress(
        tokenMint,
        userPubkey
      );

      const accountInfo = await getAccount(this.connection, tokenAccount);
      const balance = accountInfo.amount.toString();

      const uiBalance = new BigNumber(balance)
        .dividedBy(new BigNumber(10).pow(token.decimals))
        .toFixed();

      return {
        token,
        balance,
        uiBalance,
        tokenAccount: tokenAccount.toBase58(),
      };
    } catch (error) {
      // Account doesn't exist
      return {
        token,
        balance: '0',
        uiBalance: '0',
        tokenAccount: '',
      };
    }
  }

  /**
   * Check if a token account exists for a wallet
   * @param walletAddress - User's wallet address
   * @param tokenMint - Token mint address
   * @returns True if account exists, false otherwise
   */
  async tokenAccountExists(
    walletAddress: string,
    tokenMint: string
  ): Promise<boolean> {
    try {
      const userPubkey = new PublicKey(walletAddress);
      const mint = new PublicKey(tokenMint);
      const tokenAccount = await getAssociatedTokenAddress(mint, userPubkey);

      await getAccount(this.connection, tokenAccount);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get associated token address for a wallet and mint
   * @param walletAddress - User's wallet address
   * @param tokenMint - Token mint address
   * @returns Associated token address
   */
  async getAssociatedTokenAddress(
    walletAddress: string,
    tokenMint: string
  ): Promise<string> {
    const userPubkey = new PublicKey(walletAddress);
    const mint = new PublicKey(tokenMint);
    const tokenAccount = await getAssociatedTokenAddress(mint, userPubkey);
    return tokenAccount.toBase58();
  }

  /**
   * Create instruction to create associated token account
   * @param payer - Payer's public key
   * @param walletAddress - Wallet address to create account for
   * @param tokenMint - Token mint address
   * @returns Create account instruction
   */
  async createAssociatedTokenAccountInstruction(
    payer: PublicKey,
    walletAddress: string,
    tokenMint: string
  ) {
    const userPubkey = new PublicKey(walletAddress);
    const mint = new PublicKey(tokenMint);
    const tokenAccount = await getAssociatedTokenAddress(mint, userPubkey);

    return createAssociatedTokenAccountInstruction(
      payer,
      tokenAccount,
      userPubkey,
      mint
    );
  }

  /**
   * Validate if an address is a valid Solana public key
   * @param address - Address to validate
   * @returns True if valid, false otherwise
   */
  isValidAddress(address: string): boolean {
    try {
      new PublicKey(address);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get SOL balance for a wallet
   * @param walletAddress - User's wallet address
   * @returns SOL balance in lamports
   */
  async getSolBalance(walletAddress: string): Promise<string> {
    try {
      const userPubkey = new PublicKey(walletAddress);
      const balance = await this.connection.getBalance(userPubkey);
      return balance.toString();
    } catch (error) {
      console.error('Error fetching SOL balance:', error);
      return '0';
    }
  }

  /**
   * Get all token accounts for a wallet
   * @param walletAddress - User's wallet address
   * @returns Array of token account addresses with their mints
   */
  async getAllTokenAccounts(
    walletAddress: string
  ): Promise<Array<{ mint: string; account: string; balance: string }>> {
    try {
      const userPubkey = new PublicKey(walletAddress);
      const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
        userPubkey,
        { programId: TOKEN_PROGRAM_ID }
      );

      return tokenAccounts.value.map((accountInfo) => ({
        mint: accountInfo.account.data.parsed.info.mint,
        account: accountInfo.pubkey.toBase58(),
        balance: accountInfo.account.data.parsed.info.tokenAmount.amount,
      }));
    } catch (error) {
      console.error('Error fetching token accounts:', error);
      return [];
    }
  }

  /**
   * Convert token amount from UI format to smallest units
   * @param amount - Amount in UI format (e.g., "1.5")
   * @param decimals - Token decimals
   * @returns Amount in smallest units
   */
  toSmallestUnits(amount: string, decimals: number): string {
    return new BigNumber(amount)
      .multipliedBy(new BigNumber(10).pow(decimals))
      .toFixed(0, BigNumber.ROUND_DOWN);
  }

  /**
   * Convert token amount from smallest units to UI format
   * @param amount - Amount in smallest units
   * @param decimals - Token decimals
   * @returns Amount in UI format
   */
  toUiAmount(amount: string, decimals: number): string {
    return new BigNumber(amount)
      .dividedBy(new BigNumber(10).pow(decimals))
      .toFixed();
  }

  /**
   * Update connection instance
   * @param connection - New connection instance
   */
  updateConnection(connection: Connection): void {
    this.connection = connection;
  }
}


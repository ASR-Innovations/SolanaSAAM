import type { Token } from '../types/token';
import type { Pool } from '../types/pool';

export const POOL_CONFIG = {
    network: 'devnet' as const,
    rpcUrl: 'https://api.devnet.solana.com',
    programId: 'SwapsVeCiPHMUAtzQWZw7RjsKjgCjhwU55QGu4U1Szw',

    tokens: [
        {
            symbol: 'USDC',
            name: 'USD Coin',
            mint: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
            decimals: 6,
        },
        {
            symbol: 'SOL',
            name: 'Solana',
            mint: 'So11111111111111111111111111111111111111112',
            decimals: 9,
        },
        {
            symbol: 'USDT',
            name: 'Tether USD',
            mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
            decimals: 6,
        },
        {
            symbol: 'ETH',
            name: 'Ethereum',
            mint: '2FPyTwcZLUg1MDrwsyoP4D6s1tM7hAkHYRjkNb5w6Pxk',
            decimals: 8,
        },
    ] as Token[],

    pools: [
        // USDC-SOL pools (4 shards)
        {
            poolAddress: 'USDCSOLPool1111111111111111111111111111111',
            tokenA: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
            tokenB: 'So11111111111111111111111111111111111111112',
            tokenASymbol: 'USDC',
            tokenBSymbol: 'SOL',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 1,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPUSDCSOLShard1111111111111111111111111111111',
            feeAccount: 'FeeUSDCSOL1111111111111111111111111111111111',
            tokenAccountA: 'TokenAUSDCSOL111111111111111111111111111111',
            tokenAccountB: 'TokenBUSDCSOL111111111111111111111111111111',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        {
            poolAddress: 'USDCSOLPool2222222222222222222222222222222',
            tokenA: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
            tokenB: 'So11111111111111111111111111111111111111112',
            tokenASymbol: 'USDC',
            tokenBSymbol: 'SOL',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 2,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPUSDCSOLShard2222222222222222222222222222',
            feeAccount: 'FeeUSDCSOL2222222222222222222222222222222',
            tokenAccountA: 'TokenAUSDCSOL222222222222222222222222222',
            tokenAccountB: 'TokenBUSDCSOL222222222222222222222222222',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        {
            poolAddress: 'USDCSOLPool3333333333333333333333333333333',
            tokenA: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
            tokenB: 'So11111111111111111111111111111111111111112',
            tokenASymbol: 'USDC',
            tokenBSymbol: 'SOL',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 3,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPUSDCSOLShard3333333333333333333333333333',
            feeAccount: 'FeeUSDCSOL3333333333333333333333333333333',
            tokenAccountA: 'TokenAUSDCSOL333333333333333333333333333',
            tokenAccountB: 'TokenBUSDCSOL333333333333333333333333333',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        {
            poolAddress: 'USDCSOLPool4444444444444444444444444444444',
            tokenA: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
            tokenB: 'So11111111111111111111111111111111111111112',
            tokenASymbol: 'USDC',
            tokenBSymbol: 'SOL',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 4,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPUSDCSOLShard4444444444444444444444444444',
            feeAccount: 'FeeUSDCSOL4444444444444444444444444444444',
            tokenAccountA: 'TokenAUSDCSOL444444444444444444444444444',
            tokenAccountB: 'TokenBUSDCSOL444444444444444444444444444',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        // USDC-USDT pools (4 shards)
        {
            poolAddress: 'USDCUSDTPool1111111111111111111111111111111',
            tokenA: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
            tokenB: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
            tokenASymbol: 'USDC',
            tokenBSymbol: 'USDT',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 1,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPUSDCUSDTShard111111111111111111111111111',
            feeAccount: 'FeeUSDCUSDT111111111111111111111111111111',
            tokenAccountA: 'TokenAUSDCUSDT11111111111111111111111111',
            tokenAccountB: 'TokenBUSDCUSDT11111111111111111111111111',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        {
            poolAddress: 'USDCUSDTPool2222222222222222222222222222222',
            tokenA: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
            tokenB: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
            tokenASymbol: 'USDC',
            tokenBSymbol: 'USDT',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 2,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPUSDCUSDTShard222222222222222222222222222',
            feeAccount: 'FeeUSDCUSDT222222222222222222222222222222',
            tokenAccountA: 'TokenAUSDCUSDT22222222222222222222222222',
            tokenAccountB: 'TokenBUSDCUSDT22222222222222222222222222',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        {
            poolAddress: 'USDCUSDTPool3333333333333333333333333333333',
            tokenA: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
            tokenB: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
            tokenASymbol: 'USDC',
            tokenBSymbol: 'USDT',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 3,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPUSDCUSDTShard333333333333333333333333333',
            feeAccount: 'FeeUSDCUSDT333333333333333333333333333333',
            tokenAccountA: 'TokenAUSDCUSDT33333333333333333333333333',
            tokenAccountB: 'TokenBUSDCUSDT33333333333333333333333333',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        {
            poolAddress: 'USDCUSDTPool4444444444444444444444444444444',
            tokenA: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
            tokenB: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
            tokenASymbol: 'USDC',
            tokenBSymbol: 'USDT',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 4,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPUSDCUSDTShard444444444444444444444444444',
            feeAccount: 'FeeUSDCUSDT444444444444444444444444444444',
            tokenAccountA: 'TokenAUSDCUSDT44444444444444444444444444',
            tokenAccountB: 'TokenBUSDCUSDT44444444444444444444444444',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        // SOL-ETH pools (4 shards)
        {
            poolAddress: 'SOLETHPool11111111111111111111111111111111',
            tokenA: 'So11111111111111111111111111111111111111112',
            tokenB: '2FPyTwcZLUg1MDrwsyoP4D6s1tM7hAkHYRjkNb5w6Pxk',
            tokenASymbol: 'SOL',
            tokenBSymbol: 'ETH',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 1,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPSOLETHShard1111111111111111111111111111111',
            feeAccount: 'FeeSOLETH11111111111111111111111111111111',
            tokenAccountA: 'TokenASOLETH1111111111111111111111111111',
            tokenAccountB: 'TokenBSOLETH1111111111111111111111111111',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        {
            poolAddress: 'SOLETHPool22222222222222222222222222222222',
            tokenA: 'So11111111111111111111111111111111111111112',
            tokenB: '2FPyTwcZLUg1MDrwsyoP4D6s1tM7hAkHYRjkNb5w6Pxk',
            tokenASymbol: 'SOL',
            tokenBSymbol: 'ETH',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 2,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPSOLETHShard2222222222222222222222222222222',
            feeAccount: 'FeeSOLETH22222222222222222222222222222222',
            tokenAccountA: 'TokenASOLETH2222222222222222222222222222',
            tokenAccountB: 'TokenBSOLETH2222222222222222222222222222',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        {
            poolAddress: 'SOLETHPool33333333333333333333333333333333',
            tokenA: 'So11111111111111111111111111111111111111112',
            tokenB: '2FPyTwcZLUg1MDrwsyoP4D6s1tM7hAkHYRjkNb5w6Pxk',
            tokenASymbol: 'SOL',
            tokenBSymbol: 'ETH',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 3,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPSOLETHShard3333333333333333333333333333333',
            feeAccount: 'FeeSOLETH33333333333333333333333333333333',
            tokenAccountA: 'TokenASOLETH3333333333333333333333333333',
            tokenAccountB: 'TokenBSOLETH3333333333333333333333333333',
            deployedAt: '2024-01-01T00:00:00Z',
        },
        {
            poolAddress: 'SOLETHPool44444444444444444444444444444444',
            tokenA: 'So11111111111111111111111111111111111111112',
            tokenB: '2FPyTwcZLUg1MDrwsyoP4D6s1tM7hAkHYRjkNb5w6Pxk',
            tokenASymbol: 'SOL',
            tokenBSymbol: 'ETH',
            liquidityA: '0',
            liquidityB: '0',
            shardNumber: 4,
            authority: 'Auth1111111111111111111111111111111111111111',
            poolTokenMint: 'LPSOLETHShard4444444444444444444444444444444',
            feeAccount: 'FeeSOLETH44444444444444444444444444444444',
            tokenAccountA: 'TokenASOLETH4444444444444444444444444444',
            tokenAccountB: 'TokenBSOLETH4444444444444444444444444444',
            deployedAt: '2024-01-01T00:00:00Z',
        },
    ] as Pool[],
};

// Helper function to get token by mint address
export function getTokenByMint(mint: string): Token | undefined {
    return POOL_CONFIG.tokens.find((token) => token.mint === mint);
}

// Helper function to get token by symbol
export function getTokenBySymbol(symbol: string): Token | undefined {
    return POOL_CONFIG.tokens.find((token) => token.symbol === symbol);
}

// Helper function to get pools by token pair
export function getPoolsByPair(tokenA: string, tokenB: string): Pool[] {
    return POOL_CONFIG.pools.filter(
        (pool) =>
            (pool.tokenA === tokenA && pool.tokenB === tokenB) ||
            (pool.tokenA === tokenB && pool.tokenB === tokenA)
    );
}

// Helper function to get pools by token pair symbols
export function getPoolsByPairSymbols(symbolA: string, symbolB: string): Pool[] {
    return POOL_CONFIG.pools.filter(
        (pool) =>
            (pool.tokenASymbol === symbolA && pool.tokenBSymbol === symbolB) ||
            (pool.tokenASymbol === symbolB && pool.tokenBSymbol === symbolA)
    );
}

// Helper function to get all unique token pairs
export function getTokenPairs(): Array<[Token, Token]> {
    const pairs = new Map<string, [Token, Token]>();

    POOL_CONFIG.pools.forEach((pool) => {
        const tokenA = getTokenByMint(pool.tokenA);
        const tokenB = getTokenByMint(pool.tokenB);

        if (tokenA && tokenB) {
            const pairKey = [tokenA.symbol, tokenB.symbol].sort().join('-');
            if (!pairs.has(pairKey)) {
                pairs.set(pairKey, [tokenA, tokenB]);
            }
        }
    });

    return Array.from(pairs.values());
}

// Helper function to get pool by address
export function getPoolByAddress(address: string): Pool | undefined {
    return POOL_CONFIG.pools.find((pool) => pool.poolAddress === address);
}

/**
 * Zcash RPC Client
 *
 * Provides a clean interface to interact with Zcash nodes (zcashd or Zebra).
 * Supports both mainnet and testnet connections.
 *
 * Usage:
 *   const client = new ZcashRPC({
 *     host: 'localhost',
 *     port: 8232,
 *     username: 'user',
 *     password: 'pass'
 *   });
 *
 *   const info = await client.getBlockchainInfo();
 */

import axios, { AxiosInstance } from 'axios';

interface ZcashRPCConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  timeout?: number;
}

interface BlockchainInfo {
  chain: string;
  blocks: number;
  headers: number;
  bestblockhash: string;
  difficulty: number;
  verificationprogress: number;
  chainwork: string;
  pruned: boolean;
  size_on_disk: number;
  commitments: number;
  valuePools: ValuePool[];
  consensus?: {
    chaintip: string;
    nextblock: string;
  };
}

interface ValuePool {
  id: string; // 'transparent', 'sprout', 'sapling', 'orchard'
  chainValue: number; // Value in zatoshis
  chainValueZat: number;
  monitored: boolean;
}

interface Block {
  hash: string;
  confirmations: number;
  height: number;
  version: number;
  merkleroot: string;
  time: number;
  nonce: string;
  difficulty: number;
  tx: string[]; // Transaction IDs
  size: number;
  chainwork: string;
  previousblockhash?: string;
  nextblockhash?: string;
}

interface Transaction {
  txid: string;
  version: number;
  locktime: number;
  vin: any[]; // Inputs (can be transparent or shielded)
  vout: any[]; // Outputs (can be transparent or shielded)
  vShieldedSpend?: any[]; // Sapling spends
  vShieldedOutput?: any[]; // Sapling outputs
  valueBalance?: number; // Net shielded value
  blockhash?: string;
  confirmations?: number;
  time?: number;
  blocktime?: number;
}

export class ZcashRPC {
  private client: AxiosInstance;
  private config: ZcashRPCConfig;
  private requestId: number = 0;

  constructor(config?: Partial<ZcashRPCConfig>) {
    // Load from environment variables with defaults
    this.config = {
      host: config?.host || process.env.ZCASH_RPC_HOST || 'localhost',
      port: config?.port || parseInt(process.env.ZCASH_RPC_PORT || '8232'),
      username: config?.username || process.env.ZCASH_RPC_USER || '',
      password: config?.password || process.env.ZCASH_RPC_PASSWORD || '',
      timeout: config?.timeout || 30000, // 30 seconds
    };

    const rpcUrl = `http://${this.config.host}:${this.config.port}`;

    this.client = axios.create({
      baseURL: rpcUrl,
      timeout: this.config.timeout,
      auth: {
        username: this.config.username,
        password: this.config.password,
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Make a JSON-RPC call to the Zcash node
   */
  private async call<T = any>(method: string, params: any[] = []): Promise<T> {
    try {
      const response = await this.client.post('', {
        jsonrpc: '1.0',
        id: ++this.requestId,
        method,
        params,
      });

      if (response.data.error) {
        throw new Error(
          `RPC Error: ${response.data.error.message} (code: ${response.data.error.code})`
        );
      }

      return response.data.result;
    } catch (error: any) {
      if (error.response) {
        // RPC returned an error
        const rpcError = error.response.data?.error;
        if (rpcError) {
          throw new Error(`RPC Error: ${rpcError.message} (code: ${rpcError.code})`);
        }
      }

      // Network or other error
      if (error.code === 'ECONNREFUSED') {
        throw new Error(
          `Cannot connect to Zcash node at ${this.config.host}:${this.config.port}. ` +
          `Is zcashd or zebra running?`
        );
      }

      throw error;
    }
  }

  /**
   * Test connection to Zcash node
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.getBlockchainInfo();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get blockchain information
   */
  async getBlockchainInfo(): Promise<BlockchainInfo> {
    return this.call<BlockchainInfo>('getblockchaininfo');
  }

  /**
   * Get block by hash
   */
  async getBlock(hash: string, verbosity: number = 1): Promise<Block> {
    return this.call<Block>('getblock', [hash, verbosity]);
  }

  /**
   * Get block hash by height
   */
  async getBlockHash(height: number): Promise<string> {
    return this.call<string>('getblockhash', [height]);
  }

  /**
   * Get block by height
   */
  async getBlockByHeight(height: number, verbosity: number = 1): Promise<Block> {
    const hash = await this.getBlockHash(height);
    return this.getBlock(hash, verbosity);
  }

  /**
   * Get latest blocks
   */
  async getLatestBlocks(limit: number = 10): Promise<Block[]> {
    const info = await this.getBlockchainInfo();
    const currentHeight = info.blocks;

    const blocks: Block[] = [];
    for (let i = 0; i < limit; i++) {
      const height = currentHeight - i;
      if (height < 0) break;

      try {
        const block = await this.getBlockByHeight(height);
        blocks.push(block);
      } catch (error) {
        console.error(`Error fetching block at height ${height}:`, error);
      }
    }

    return blocks;
  }

  /**
   * Get raw transaction
   */
  async getRawTransaction(txid: string, verbose: boolean = true): Promise<Transaction | string> {
    return this.call('getrawtransaction', [txid, verbose ? 1 : 0]);
  }

  /**
   * Get network info
   */
  async getNetworkInfo(): Promise<any> {
    return this.call('getnetworkinfo');
  }

  /**
   * Get mining info (includes hashrate)
   */
  async getMiningInfo(): Promise<any> {
    return this.call('getmininginfo');
  }

  /**
   * Calculate pool distribution from blockchain info
   */
  async getPoolDistribution() {
    const info = await this.getBlockchainInfo();

    if (!info.valuePools || info.valuePools.length === 0) {
      throw new Error('Value pools not available from node');
    }

    // Convert from zatoshis to ZEC and calculate percentages
    const pools = info.valuePools.reduce((acc, pool) => {
      acc[pool.id] = pool.chainValue / 1e8; // zatoshis to ZEC
      return acc;
    }, {} as Record<string, number>);

    const total = Object.values(pools).reduce((sum, val) => sum + val, 0);

    const distribution = {
      transparent: pools.transparent || 0,
      sprout: pools.sprout || 0,
      sapling: pools.sapling || 0,
      orchard: pools.orchard || 0,
      total,
      percentages: {
        transparent: total > 0 ? (pools.transparent || 0) / total * 100 : 0,
        sprout: total > 0 ? (pools.sprout || 0) / total * 100 : 0,
        sapling: total > 0 ? (pools.sapling || 0) / total * 100 : 0,
        orchard: total > 0 ? (pools.orchard || 0) / total * 100 : 0,
      },
      shielded: (pools.sprout || 0) + (pools.sapling || 0) + (pools.orchard || 0),
      shieldedPercentage: 0,
    };

    distribution.shieldedPercentage = total > 0
      ? (distribution.shielded / total * 100)
      : 0;

    return distribution;
  }

  /**
   * Get network hash rate (estimated from difficulty)
   */
  async getNetworkHashRate(): Promise<number> {
    try {
      // Try to get from mining info first
      const miningInfo = await this.getMiningInfo();
      if (miningInfo.networkhashps) {
        return miningInfo.networkhashps;
      }
    } catch (error) {
      // Fall back to calculation from difficulty
    }

    const info = await this.getBlockchainInfo();
    // Hash rate approximation: difficulty * 2^32 / target_block_time
    // Zcash target block time is 75 seconds
    return (info.difficulty * Math.pow(2, 32)) / 75;
  }

  /**
   * Get current supply and pool metrics
   */
  async getSupplyMetrics() {
    const info = await this.getBlockchainInfo();
    const poolDist = await this.getPoolDistribution();

    return {
      blockHeight: info.blocks,
      totalSupply: poolDist.total,
      circulatingSupply: poolDist.total, // Zcash has no premine
      transparentPool: poolDist.transparent,
      shieldedPool: poolDist.shielded,
      shieldedPercentage: poolDist.shieldedPercentage,
      pools: {
        transparent: poolDist.transparent,
        sprout: poolDist.sprout,
        sapling: poolDist.sapling,
        orchard: poolDist.orchard,
      },
    };
  }

  /**
   * Analyze transaction type (transparent, shielding, deshielding, shielded)
   */
  analyzeTransactionType(tx: Transaction): 'transparent' | 'shielding' | 'deshielding' | 'shielded' {
    const hasTransparentInputs = tx.vin && tx.vin.length > 0;
    const hasTransparentOutputs = tx.vout && tx.vout.length > 0;
    const hasShieldedSpends = tx.vShieldedSpend && tx.vShieldedSpend.length > 0;
    const hasShieldedOutputs = tx.vShieldedOutput && tx.vShieldedOutput.length > 0;

    if (hasTransparentInputs && hasShieldedOutputs) {
      return 'shielding'; // t → z
    } else if (hasShieldedSpends && hasTransparentOutputs) {
      return 'deshielding'; // z → t
    } else if (hasShieldedSpends && hasShieldedOutputs) {
      return 'shielded'; // z → z (fully private)
    } else {
      return 'transparent'; // t → t
    }
  }

  /**
   * Get transactions from recent blocks
   */
  async getRecentTransactions(limit: number = 20): Promise<any[]> {
    const blocks = await this.getLatestBlocks(10);
    const transactions: any[] = [];

    for (const block of blocks) {
      if (transactions.length >= limit) break;

      for (const txid of block.tx.slice(0, 5)) { // Get first 5 txs per block
        if (transactions.length >= limit) break;

        try {
          const tx = await this.getRawTransaction(txid, true) as Transaction;
          const type = this.analyzeTransactionType(tx);

          transactions.push({
            txid: tx.txid,
            blockHeight: block.height,
            timestamp: block.time,
            type,
            confirmations: tx.confirmations || 0,
            blockHash: block.hash,
          });
        } catch (error) {
          console.error(`Error fetching transaction ${txid}:`, error);
        }
      }
    }

    return transactions.slice(0, limit);
  }

  /**
   * Get comprehensive network statistics
   */
  async getNetworkStats() {
    const info = await this.getBlockchainInfo();
    const poolDist = await this.getPoolDistribution();
    const hashRate = await this.getNetworkHashRate();

    return {
      blockHeight: info.blocks,
      difficulty: info.difficulty,
      hashRate,
      totalSupply: poolDist.total,
      circulatingSupply: poolDist.total,
      transparentPool: poolDist.transparent,
      shieldedPool: poolDist.shielded,
      shieldedPercentage: poolDist.shieldedPercentage,
      pools: poolDist,
      averageBlockTime: 75, // Zcash target is 75 seconds
      chain: info.chain,
      verificationProgress: info.verificationprogress,
      pruned: info.pruned,
    };
  }
}

/**
 * Create a Zcash RPC client with default configuration
 */
export function createZcashClient(config?: Partial<ZcashRPCConfig>): ZcashRPC {
  return new ZcashRPC(config);
}

/**
 * Create a testnet client
 */
export function createTestnetClient(config?: Partial<ZcashRPCConfig>): ZcashRPC {
  return new ZcashRPC({
    ...config,
    port: config?.port || 18232, // Testnet default port
  });
}

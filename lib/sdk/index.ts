import axios, { AxiosInstance } from "axios";
import type {
  NetworkStats,
  PoolDistribution,
  Transaction,
  Block,
  PrivacyMetrics,
  PriceData,
  APIResponse,
} from "@/types";

export interface inZightSDKConfig {
  apiKey?: string;
  baseURL?: string;
  timeout?: number;
}

export class inZightSDK {
  private client: AxiosInstance;

  constructor(config: inZightSDKConfig = {}) {
    const baseURL =
      config.baseURL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:3001";

    this.client = axios.create({
      baseURL: `${baseURL}/api/v1`,
      timeout: config.timeout || 10000,
      headers: {
        "Content-Type": "application/json",
        ...(config.apiKey && { "X-API-Key": config.apiKey }),
      },
    });
  }

  /**
   * Network related methods
   */
  network = {
    /**
     * Get current network statistics
     */
    getStats: async (): Promise<NetworkStats> => {
      const response = await this.client.get<APIResponse<NetworkStats>>(
        "/network/stats"
      );
      return response.data.data;
    },

    /**
     * Get pool distribution (transparent, shielded pools)
     */
    getPoolDistribution: async (): Promise<PoolDistribution> => {
      const response = await this.client.get<APIResponse<PoolDistribution>>(
        "/network/pool-distribution"
      );
      return response.data.data;
    },

    /**
     * Get historical network statistics
     * @param timeframe - Time range (1h, 24h, 7d, 30d)
     */
    getHistoricalStats: async (
      timeframe: string = "24h"
    ): Promise<NetworkStats[]> => {
      const response = await this.client.get<APIResponse<NetworkStats[]>>(
        `/network/stats/history?timeframe=${timeframe}`
      );
      return response.data.data;
    },
  };

  /**
   * Block related methods
   */
  blocks = {
    /**
     * Get latest blocks
     * @param limit - Number of blocks to retrieve (default: 10)
     */
    getLatest: async (limit: number = 10): Promise<Block[]> => {
      const response = await this.client.get<APIResponse<Block[]>>(
        `/blocks/latest?limit=${limit}`
      );
      return response.data.data;
    },

    /**
     * Get block by height
     * @param height - Block height
     */
    getByHeight: async (height: number): Promise<Block> => {
      const response = await this.client.get<APIResponse<Block>>(
        `/blocks/${height}`
      );
      return response.data.data;
    },

    /**
     * Get block by hash
     * @param hash - Block hash
     */
    getByHash: async (hash: string): Promise<Block> => {
      const response = await this.client.get<APIResponse<Block>>(
        `/blocks/hash/${hash}`
      );
      return response.data.data;
    },
  };

  /**
   * Transaction related methods
   */
  transactions = {
    /**
     * Get latest transactions
     * @param limit - Number of transactions to retrieve (default: 20)
     */
    getLatest: async (limit: number = 20): Promise<Transaction[]> => {
      const response = await this.client.get<APIResponse<Transaction[]>>(
        `/transactions/latest?limit=${limit}`
      );
      return response.data.data;
    },

    /**
     * Get transaction by ID
     * @param txid - Transaction ID
     */
    getById: async (txid: string): Promise<Transaction> => {
      const response = await this.client.get<APIResponse<Transaction>>(
        `/transactions/${txid}`
      );
      return response.data.data;
    },

    /**
     * Get transactions by type
     * @param type - Transaction type (transparent, shielding, deshielding, shielded)
     * @param limit - Number of transactions to retrieve
     */
    getByType: async (
      type: string,
      limit: number = 20
    ): Promise<Transaction[]> => {
      const response = await this.client.get<APIResponse<Transaction[]>>(
        `/transactions/type/${type}?limit=${limit}`
      );
      return response.data.data;
    },
  };

  /**
   * Privacy metrics related methods
   */
  privacy = {
    /**
     * Get current privacy metrics
     */
    getMetrics: async (): Promise<PrivacyMetrics> => {
      const response = await this.client.get<APIResponse<PrivacyMetrics>>(
        "/privacy/metrics"
      );
      return response.data.data;
    },

    /**
     * Get privacy health score trend
     * @param timeframe - Time range (1h, 24h, 7d, 30d)
     */
    getHealthTrend: async (
      timeframe: string = "7d"
    ): Promise<PrivacyMetrics[]> => {
      const response = await this.client.get<APIResponse<PrivacyMetrics[]>>(
        `/privacy/metrics/history?timeframe=${timeframe}`
      );
      return response.data.data;
    },

    /**
     * Get shielded pool adoption trend
     * @param timeframe - Time range (1h, 24h, 7d, 30d)
     */
    getShieldedTrend: async (timeframe: string = "7d"): Promise<any[]> => {
      const response = await this.client.get<APIResponse<any[]>>(
        `/privacy/shielded-trend?timeframe=${timeframe}`
      );
      return response.data.data;
    },
  };

  /**
   * Price related methods
   */
  price = {
    /**
     * Get current price data
     */
    getCurrent: async (): Promise<PriceData> => {
      const response = await this.client.get<APIResponse<PriceData>>("/price");
      return response.data.data;
    },

    /**
     * Get historical price data
     * @param timeframe - Time range (1h, 24h, 7d, 30d, 90d, 1y)
     */
    getHistory: async (timeframe: string = "7d"): Promise<PriceData[]> => {
      const response = await this.client.get<APIResponse<PriceData[]>>(
        `/price/history?timeframe=${timeframe}`
      );
      return response.data.data;
    },
  };

  /**
   * Viewing key related methods (private analytics)
   */
  viewingKey = {
    /**
     * Import a viewing key
     * @param viewingKey - The viewing key to import
     * @param label - Optional label for the viewing key
     */
    import: async (viewingKey: string, label?: string): Promise<any> => {
      const response = await this.client.post("/viewing-keys/import", {
        viewingKey,
        label,
      });
      return response.data.data;
    },

    /**
     * Get balance for a viewing key
     * @param viewingKey - The viewing key
     */
    getBalance: async (viewingKey: string): Promise<number> => {
      const response = await this.client.post<APIResponse<{ balance: number }>>(
        "/viewing-keys/balance",
        {
          viewingKey,
        }
      );
      return response.data.data.balance;
    },

    /**
     * Get transaction history for a viewing key
     * @param viewingKey - The viewing key
     * @param options - Query options (limit, offset)
     */
    getTransactions: async (
      viewingKey: string,
      options: { limit?: number; offset?: number } = {}
    ): Promise<any[]> => {
      const { limit = 20, offset = 0 } = options;
      const response = await this.client.post<APIResponse<any[]>>(
        "/viewing-keys/transactions",
        {
          viewingKey,
          limit,
          offset,
        }
      );
      return response.data.data;
    },
  };
}

// Export a default instance for convenience
export const inZight = new inZightSDK();

// Export types
export type {
  NetworkStats,
  PoolDistribution,
  Transaction,
  Block,
  PrivacyMetrics,
  PriceData,
};

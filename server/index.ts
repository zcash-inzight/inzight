import express, { Express, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import { WebSocketServer } from "ws";
import { createServer } from "http";
import dotenv from "dotenv";
import { createZcashClient, ZcashRPC } from "./services/zcash-rpc.js";

dotenv.config({ path: ".env.local" });

const app: Express = express();
const port = process.env.API_PORT || 3001;

// Initialize Zcash RPC client
let zcashClient: ZcashRPC;
let rpcAvailable = false;

async function initializeRPC() {
  try {
    zcashClient = createZcashClient();
    rpcAvailable = await zcashClient.testConnection();
    if (rpcAvailable) {
      console.log("✅ Connected to Zcash RPC");
      const info = await zcashClient.getBlockchainInfo();
      console.log(`📊 Chain: ${info.chain}, Blocks: ${info.blocks}`);
    } else {
      console.log("⚠️  Zcash RPC not available, some features will be limited");
    }
  } catch (error: any) {
    console.error("❌ Failed to connect to Zcash RPC:", error.message);
    console.log(
      "⚠️  Server will start but blockchain features will be limited"
    );
    rpcAvailable = false;
  }
}

// Initialize RPC on startup
initializeRPC();

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "healthy",
    rpcConnected: rpcAvailable,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Cache management
const CACHE_DURATION = 10 * 1000; // 10 seconds for regtest (faster updates)
let networkStatsCache: { data: any; timestamp: number } | null = null;
let privacyMetricsCache: { data: any; timestamp: number } | null = null;
let transactionsCache: { data: any; timestamp: number } | null = null;
let priceCache: { data: any; timestamp: number } | null = null;
let historicalCache: { [key: string]: { data: any; timestamp: number } } = {};

// ============================================================================
// NETWORK STATS ENDPOINT
// ============================================================================
app.get("/api/v1/network/stats", async (req: Request, res: Response) => {
  try {
    const now = Date.now();

    // Check cache
    if (
      networkStatsCache &&
      now - networkStatsCache.timestamp < CACHE_DURATION
    ) {
      return res.json({
        success: true,
        data: networkStatsCache.data,
        timestamp: new Date(networkStatsCache.timestamp),
        cached: true,
      });
    }

    if (!rpcAvailable) {
      throw new Error("Zcash RPC not available");
    }

    // Get real data from RPC
    const stats = await zcashClient.getNetworkStats();

    // Update cache
    networkStatsCache = {
      data: stats,
      timestamp: now,
    };

    res.json({
      success: true,
      data: stats,
      timestamp: new Date(),
      cached: false,
    });
  } catch (error: any) {
    console.error("Network stats fetch error:", error.message);

    // Fallback to cache if available
    if (networkStatsCache) {
      return res.json({
        success: true,
        data: networkStatsCache.data,
        timestamp: new Date(networkStatsCache.timestamp),
        cached: true,
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to fetch network stats: " + error.message,
      timestamp: new Date(),
    });
  }
});

// ============================================================================
// POOL DISTRIBUTION ENDPOINT
// ============================================================================
app.get(
  "/api/v1/network/pool-distribution",
  async (req: Request, res: Response) => {
    try {
      if (!rpcAvailable) {
        throw new Error("Zcash RPC not available");
      }

      const poolDist = await zcashClient.getPoolDistribution();

      res.json({
        success: true,
        data: {
          transparent: poolDist.transparent,
          sprout: poolDist.sprout,
          sapling: poolDist.sapling,
          orchard: poolDist.orchard,
          shieldedPercentage: poolDist.shieldedPercentage,
          timestamp: new Date(),
        },
        timestamp: new Date(),
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: "Failed to fetch pool distribution: " + error.message,
        timestamp: new Date(),
      });
    }
  }
);

// ============================================================================
// PRIVACY METRICS ENDPOINT
// ============================================================================
app.get("/api/v1/privacy/metrics", async (req: Request, res: Response) => {
  try {
    const now = Date.now();

    // Check cache
    if (
      privacyMetricsCache &&
      now - privacyMetricsCache.timestamp < CACHE_DURATION
    ) {
      return res.json({
        success: true,
        data: privacyMetricsCache.data,
        timestamp: new Date(privacyMetricsCache.timestamp),
        cached: true,
      });
    }

    if (!rpcAvailable) {
      throw new Error("Zcash RPC not available");
    }

    // Get recent blocks
    const blocks = await zcashClient.getLatestBlocks(20);
    const poolDist = await zcashClient.getPoolDistribution();

    // Calculate privacy metrics from real blocks
    let shieldedTransactions = 0;
    let totalTransactions = 0;

    for (const block of blocks) {
      totalTransactions += block.tx.length;
      // Analyze transactions to count shielded ones
      for (const txid of block.tx) {
        try {
          const tx = await zcashClient.getRawTransaction(txid, true);
          if (typeof tx !== "string") {
            const type = zcashClient.analyzeTransactionType(tx);
            if (type === "shielded" || type === "shielding") {
              shieldedTransactions++;
            }
          }
        } catch (error) {
          // Skip if transaction not found or error
        }
      }
    }

    const fullyShieldedPercentage =
      totalTransactions > 0
        ? (shieldedTransactions / totalTransactions) * 100
        : 0;

    // Privacy Health Score calculation
    const privacyHealthScore = Math.min(
      Math.round(
        poolDist.shieldedPercentage * 0.6 + // 60% weight on pool percentage
          fullyShieldedPercentage * 0.4 // 40% weight on transaction percentage
      ),
      100
    );

    const metrics = {
      privacyHealthScore: Math.round(privacyHealthScore),
      fullyShieldedTxPercentage: parseFloat(fullyShieldedPercentage.toFixed(2)),
      shieldingVelocity: 0, // Will calculate from historical data later
      averageShieldedValue: 0,
      uniqueShieldedAddresses: Math.round(shieldedTransactions * 0.8),
      timestamp: new Date(),
    };

    // Update cache
    privacyMetricsCache = {
      data: metrics,
      timestamp: now,
    };

    res.json({
      success: true,
      data: metrics,
      timestamp: new Date(),
      cached: false,
    });
  } catch (error: any) {
    console.error("Privacy metrics fetch error:", error.message);

    // Fallback to cache
    if (privacyMetricsCache) {
      return res.json({
        success: true,
        data: privacyMetricsCache.data,
        timestamp: new Date(privacyMetricsCache.timestamp),
        cached: true,
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to fetch privacy metrics: " + error.message,
      timestamp: new Date(),
    });
  }
});

// ============================================================================
// HISTORICAL DATA ENDPOINT
// ============================================================================
app.get("/api/v1/analytics/historical", async (req: Request, res: Response) => {
  try {
    const range = (req.query.range as string) || "24H";
    const now = Date.now();

    // Check cache
    if (
      historicalCache[range] &&
      now - historicalCache[range].timestamp < CACHE_DURATION
    ) {
      return res.json({
        success: true,
        data: historicalCache[range].data,
        timestamp: new Date(historicalCache[range].timestamp),
        cached: true,
      });
    }

    if (!rpcAvailable) {
      throw new Error("Zcash RPC not available");
    }

    // Determine how many blocks to fetch
    let limit = 24;
    if (range === "7D") limit = 50;
    if (range === "30D") limit = 100;

    const blocks = await zcashClient.getLatestBlocks(limit);
    const poolDist = await zcashClient.getPoolDistribution();

    // Process blocks into historical data
    const historicalData = blocks.reverse().map((block) => ({
      timestamp: block.time * 1000,
      shieldedPercentage: poolDist.shieldedPercentage,
      blockHeight: block.height,
      tps: block.tx.length / 75,
      privacyScore: Math.round(poolDist.shieldedPercentage),
    }));

    // Update cache
    historicalCache[range] = {
      data: historicalData,
      timestamp: now,
    };

    res.json({
      success: true,
      data: historicalData,
      timestamp: new Date(),
      cached: false,
    });
  } catch (error: any) {
    console.error("Historical data fetch error:", error.message);

    const range = (req.query.range as string) || "24H";
    if (historicalCache[range]) {
      return res.json({
        success: true,
        data: historicalCache[range].data,
        timestamp: new Date(historicalCache[range].timestamp),
        cached: true,
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to fetch historical data: " + error.message,
      timestamp: new Date(),
    });
  }
});

// ============================================================================
// LATEST BLOCKS ENDPOINT
// ============================================================================
app.get("/api/v1/blocks/latest", async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;

    if (!rpcAvailable) {
      throw new Error("Zcash RPC not available");
    }

    const blocks = await zcashClient.getLatestBlocks(limit);

    const formattedBlocks = blocks.map((block) => ({
      height: block.height,
      hash: block.hash,
      timestamp: new Date(block.time * 1000),
      transactions: block.tx.length,
      size: block.size,
      miner: "Unknown",
      difficulty: block.difficulty,
      reward: 3.125, // Current Zcash reward
    }));

    res.json({
      success: true,
      data: formattedBlocks,
      timestamp: new Date(),
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch blocks: " + error.message,
      timestamp: new Date(),
    });
  }
});

// ============================================================================
// LATEST TRANSACTIONS ENDPOINT
// ============================================================================
app.get("/api/v1/transactions/latest", async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const now = Date.now();

    // Check cache
    if (
      transactionsCache &&
      now - transactionsCache.timestamp < CACHE_DURATION
    ) {
      return res.json({
        success: true,
        data: transactionsCache.data.slice(0, limit),
        timestamp: new Date(transactionsCache.timestamp),
        cached: true,
      });
    }

    if (!rpcAvailable) {
      throw new Error("Zcash RPC not available");
    }

    const transactions = await zcashClient.getRecentTransactions(limit);

    // Update cache
    transactionsCache = {
      data: transactions,
      timestamp: now,
    };

    res.json({
      success: true,
      data: transactions.slice(0, limit),
      timestamp: new Date(),
      cached: false,
    });
  } catch (error: any) {
    console.error("Transactions fetch error:", error.message);

    if (transactionsCache) {
      return res.json({
        success: true,
        data: transactionsCache.data.slice(0, limit),
        timestamp: new Date(transactionsCache.timestamp),
        cached: true,
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to fetch transactions: " + error.message,
      timestamp: new Date(),
    });
  }
});

// ============================================================================
// PRICE ENDPOINT (CoinGecko - keep as is)
// ============================================================================
app.get("/api/v1/price", async (req: Request, res: Response) => {
  try {
    const now = Date.now();

    // Check cache
    if (priceCache && now - priceCache.timestamp < 60000) {
      return res.json(priceCache.data);
    }

    // For regtest, return mock data (no real price)
    const info = await zcashClient.getBlockchainInfo();
    if (info.chain === "regtest" || info.chain === "test") {
      const result = {
        success: true,
        data: {
          price: 42.5, // Mock price for regtest
          volume24h: 1000000,
          marketCap: 50000000,
          change24h: 2.5,
          timestamp: new Date(),
        },
        timestamp: new Date(),
      };

      priceCache = { data: result, timestamp: now };
      return res.json(result);
    }

    // Fetch from CoinGecko for mainnet
    const response = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=zcash&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true"
    );

    if (!response.ok) {
      throw new Error("CoinGecko API failed");
    }

    const data = await response.json();
    const zecData = data.zcash;

    const result = {
      success: true,
      data: {
        price: zecData.usd,
        volume24h: zecData.usd_24h_vol,
        marketCap: zecData.usd_market_cap,
        change24h: zecData.usd_24h_change,
        timestamp: new Date(),
      },
      timestamp: new Date(),
    };

    priceCache = { data: result, timestamp: now };
    res.json(result);
  } catch (error: any) {
    console.error("Price fetch error:", error.message);

    if (priceCache) {
      return res.json(priceCache.data);
    }

    res.status(500).json({
      success: false,
      error: "Failed to fetch price data: " + error.message,
      timestamp: new Date(),
    });
  }
});

// ============================================================================
// VIEWING KEY ENDPOINTS
// ============================================================================

// Import viewing key
app.post("/api/v1/viewing-keys/import", async (req: Request, res: Response) => {
  try {
    const { viewingKey, label } = req.body;

    if (!viewingKey || !viewingKey.trim()) {
      return res.status(400).json({
        success: false,
        error: "Viewing key is required",
        timestamp: new Date(),
      });
    }

    if (!rpcAvailable) {
      throw new Error("Zcash RPC not available");
    }

    // Import viewing key to node
    let address: string = "";
    let alreadyImported = false;

    try {
      address = await zcashClient.call("z_importviewingkey", [
        viewingKey,
        "no",
        0,
      ]);
    } catch (error: any) {
      // Check if already imported (this is actually a success case)
      if (error.message && error.message.includes("already contains")) {
        alreadyImported = true;
        // Extract address from error message
        const match = error.message.match(/address: ([a-z0-9]+)/);
        if (match) {
          address = match[1];
        }
      } else {
        throw error;
      }
    }

    res.json({
      success: true,
      data: {
        imported: !alreadyImported,
        alreadyImported: alreadyImported,
        label: label || "Imported Key",
        address: address || "imported successfully",
      },
      timestamp: new Date(),
    });
  } catch (error: any) {
    console.error("Viewing key import error:", error.message);
    res.status(500).json({
      success: false,
      error: "Failed to import viewing key: " + error.message,
      timestamp: new Date(),
    });
  }
});

// Get balance from viewing key
app.post(
  "/api/v1/viewing-keys/balance",
  async (req: Request, res: Response) => {
    try {
      const { viewingKey } = req.body;

      if (!viewingKey || !viewingKey.trim()) {
        return res.status(400).json({
          success: false,
          error: "Viewing key is required",
          timestamp: new Date(),
        });
      }

      if (!rpcAvailable) {
        throw new Error("Zcash RPC not available");
      }

      // Import viewing key and get the address
      let address: string;
      try {
        address = await zcashClient.call("z_importviewingkey", [
          viewingKey,
          "no",
          0,
        ]);
      } catch (e: any) {
        // If already imported, get address from viewing key
        if (e.message && e.message.includes("already contains")) {
          // Extract address from error message
          const match = e.message.match(/address: ([a-z0-9]+)/);
          if (match) {
            address = match[1];
          } else {
            // Try to get all addresses and find matching one
            const addresses = await zcashClient.call("z_listaddresses");
            // For now, just use the last one as a fallback
            address =
              Array.isArray(addresses) && addresses.length > 0
                ? addresses[addresses.length - 1]
                : "";
          }
        } else {
          throw e;
        }
      }

      if (!address) {
        throw new Error("Could not determine address from viewing key");
      }

      // Get balance using the address
      const received = await zcashClient.call("z_listreceivedbyaddress", [
        address,
        0,
      ]);
      const balance = Array.isArray(received)
        ? received.reduce(
            (sum: number, item: any) => sum + (item.amount || 0),
            0
          )
        : 0;

      res.json({
        success: true,
        data: {
          balance: balance,
          balanceUSD: balance * 42.5, // Mock USD conversion
          address: address,
        },
        timestamp: new Date(),
      });
    } catch (error: any) {
      console.error("Balance fetch error:", error.message);
      res.status(500).json({
        success: false,
        error: "Failed to fetch balance: " + error.message,
        timestamp: new Date(),
      });
    }
  }
);

// Get transactions from viewing key
app.post(
  "/api/v1/viewing-keys/transactions",
  async (req: Request, res: Response) => {
    try {
      const { viewingKey, limit = 20 } = req.body;

      if (!viewingKey || !viewingKey.trim()) {
        return res.status(400).json({
          success: false,
          error: "Viewing key is required",
          timestamp: new Date(),
        });
      }

      if (!rpcAvailable) {
        throw new Error("Zcash RPC not available");
      }

      // Import viewing key and get address
      let address: string;
      try {
        address = await zcashClient.call("z_importviewingkey", [
          viewingKey,
          "no",
          0,
        ]);
      } catch (e: any) {
        // If already imported, extract address from error
        if (e.message && e.message.includes("already contains")) {
          const match = e.message.match(/address: ([a-z0-9]+)/);
          if (match) {
            address = match[1];
          } else {
            const addresses = await zcashClient.call("z_listaddresses");
            address =
              Array.isArray(addresses) && addresses.length > 0
                ? addresses[addresses.length - 1]
                : "";
          }
        } else {
          throw e;
        }
      }

      if (!address) {
        throw new Error("Could not determine address from viewing key");
      }

      // Get received transactions using the address
      const received = await zcashClient.call("z_listreceivedbyaddress", [
        address,
        0,
      ]);

      const transactions = Array.isArray(received)
        ? received.map((item: any) => ({
            txid: item.txid,
            amount: item.amount,
            memo: item.memo || "",
            confirmations: item.confirmations,
            blockheight: item.blockheight,
            blocktime: item.blocktime,
            type: "received",
          }))
        : [];

      res.json({
        success: true,
        data: transactions.slice(0, limit),
        timestamp: new Date(),
      });
    } catch (error: any) {
      console.error("Transactions fetch error:", error.message);
      res.status(500).json({
        success: false,
        error: "Failed to fetch transactions: " + error.message,
        timestamp: new Date(),
      });
    }
  }
);

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error("Error:", err);
  res.status(500).json({
    success: false,
    error: "Internal server error",
    timestamp: new Date(),
  });
});

// Create HTTP server
const server = createServer(app);

// WebSocket server for real-time updates
const wss = new WebSocketServer({ server, path: "/ws" });

let lastKnownBlock = 0;

wss.on("connection", (ws) => {
  console.log("New WebSocket connection established");

  ws.send(
    JSON.stringify({
      type: "connection",
      message: "Connected to inZight WebSocket",
      timestamp: new Date(),
    })
  );

  // Poll for new blocks every 10 seconds (faster for regtest)
  const interval = setInterval(async () => {
    if (ws.readyState === ws.OPEN && rpcAvailable) {
      try {
        const info = await zcashClient.getBlockchainInfo();

        if (info.blocks > lastKnownBlock) {
          lastKnownBlock = info.blocks;
          const poolDist = await zcashClient.getPoolDistribution();

          ws.send(
            JSON.stringify({
              type: "network-update",
              data: {
                blockHeight: info.blocks,
                shieldedPercentage: poolDist.shieldedPercentage,
                transactionsPerSecond: 0.5,
                timestamp: new Date(),
              },
              timestamp: new Date(),
            })
          );
        }
      } catch (error: any) {
        console.error("WebSocket update error:", error.message);
      }
    }
  }, 10000); // Check every 10 seconds

  ws.on("close", () => {
    console.log("WebSocket connection closed");
    clearInterval(interval);
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
    clearInterval(interval);
  });
});

// Start server
server.listen(port, () => {
  console.log(`⚡️ inZight API server running on port ${port}`);
  console.log(`📊 REST API: http://localhost:${port}`);
  console.log(`🔌 WebSocket: ws://localhost:${port}/ws`);
  console.log(
    `🔗 RPC Status: ${rpcAvailable ? "✅ Connected" : "❌ Not Connected"}`
  );
});

export default app;

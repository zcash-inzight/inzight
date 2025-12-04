/**
 * Test Zcash RPC Connection
 *
 * Run this to verify your Zcash node connection before starting the server
 *
 * Usage: tsx server/test-rpc.ts
 */

import { createZcashClient, createTestnetClient } from './services/zcash-rpc.js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function testRPCConnection() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔗 Testing Zcash RPC Connection');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('');

  const config = {
    host: process.env.ZCASH_RPC_HOST || 'localhost',
    port: parseInt(process.env.ZCASH_RPC_PORT || '8232'),
    username: process.env.ZCASH_RPC_USER || '',
    password: process.env.ZCASH_RPC_PASSWORD || '',
  };

  console.log('📋 Configuration:');
  console.log(`   Host: ${config.host}`);
  console.log(`   Port: ${config.port}`);
  console.log(`   User: ${config.username || '(not set)'}`);
  console.log(`   Password: ${config.password ? '***' : '(not set)'}`);
  console.log('');

  const client = createZcashClient(config);

  try {
    console.log('🔌 Testing connection...');
    const connected = await client.testConnection();

    if (!connected) {
      throw new Error('Connection failed');
    }

    console.log('✅ Connection successful!');
    console.log('');

    // Get blockchain info
    console.log('📊 Blockchain Info:');
    const info = await client.getBlockchainInfo();
    console.log(`   Chain: ${info.chain}`);
    console.log(`   Blocks: ${info.blocks.toLocaleString()}`);
    console.log(`   Difficulty: ${info.difficulty.toFixed(2)}`);
    console.log(`   Sync Progress: ${(info.verificationprogress * 100).toFixed(2)}%`);
    console.log('');

    // Get pool distribution
    console.log('💰 Pool Distribution:');
    const pools = await client.getPoolDistribution();
    console.log(`   Total Supply: ${pools.total.toLocaleString()} ZEC`);
    console.log(`   Transparent: ${pools.transparent.toLocaleString()} ZEC (${pools.percentages.transparent.toFixed(2)}%)`);
    console.log(`   Sprout: ${pools.sprout.toLocaleString()} ZEC (${pools.percentages.sprout.toFixed(2)}%)`);
    console.log(`   Sapling: ${pools.sapling.toLocaleString()} ZEC (${pools.percentages.sapling.toFixed(2)}%)`);
    console.log(`   Orchard: ${pools.orchard.toLocaleString()} ZEC (${pools.percentages.orchard.toFixed(2)}%)`);
    console.log(`   Shielded Total: ${pools.shielded.toLocaleString()} ZEC (${pools.shieldedPercentage.toFixed(2)}%)`);
    console.log('');

    // Get network stats
    console.log('⛏️  Network Stats:');
    const stats = await client.getNetworkStats();
    console.log(`   Hash Rate: ${(stats.hashRate / 1e9).toFixed(2)} GH/s`);
    console.log(`   Block Time: ${stats.averageBlockTime}s`);
    console.log('');

    // Get recent blocks
    console.log('📦 Recent Blocks:');
    const blocks = await client.getLatestBlocks(5);
    for (const block of blocks) {
      console.log(`   Block ${block.height}: ${block.tx.length} txs, ${new Date(block.time * 1000).toLocaleString()}`);
    }
    console.log('');

    // Get recent transactions
    console.log('💸 Recent Transactions:');
    const txs = await client.getRecentTransactions(5);
    for (const tx of txs) {
      console.log(`   ${tx.txid.substring(0, 16)}... [${tx.type}] (block ${tx.blockHeight})`);
    }
    console.log('');

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ All tests passed!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('👉 Your Zcash node is ready. You can now start the server:');
    console.log('   npm run server');
    console.log('');

  } catch (error: any) {
    console.log('❌ Connection failed!');
    console.log('');
    console.log('Error:', error.message);
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔧 Troubleshooting:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('Option 1: Local zcashd node');
    console.log('  1. Install zcashd: https://z.cash/download/');
    console.log('  2. Start node: zcashd -daemon');
    console.log('  3. Wait for sync (can take hours/days)');
    console.log('  4. Update .env.local with credentials');
    console.log('');
    console.log('Option 2: Zebra node (faster sync)');
    console.log('  1. Install Zebra: https://github.com/ZcashFoundation/zebra');
    console.log('  2. Start node: zebrad start');
    console.log('  3. Wait for sync');
    console.log('  4. Update .env.local with credentials');
    console.log('');
    console.log('Option 3: Public RPC (quickest for development)');
    console.log('  1. Find a public Zcash RPC endpoint');
    console.log('  2. Update .env.local:');
    console.log('     ZCASH_RPC_HOST=public-node.example.com');
    console.log('     ZCASH_RPC_PORT=8232');
    console.log('');
    console.log('Option 4: Use Blockchair fallback (temporary)');
    console.log('  The server will automatically fall back to Blockchair API');
    console.log('  if RPC is not available (but viewing keys won\'t work)');
    console.log('');

    process.exit(1);
  }
}

testRPCConnection();

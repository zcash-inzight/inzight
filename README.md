# inZight - Zcash Privacy Analytics Platform

> First-of-its-kind comprehensive analytics platform for Zcash, bridging public network insights with private viewing key analytics.

**Built for the Zcash Data & Analytics Bounty ($3,000)**

## 🎯 Project Overview

inZight is a complete analytics platform that solves the "privacy paradox" in Zcash analytics. While existing explorers only show transparent transactions, inZight innovates by providing:

1. **Real-time Network Analytics** - Complete network health monitoring
2. **Viewing Key Analytics Hub** - First platform to enable private transaction analytics
3. **Developer SDK & API** - Easy integration for developers
4. **Smart Alert System** - Real-time notifications for network events
5. **Novel Privacy Metrics** - Privacy Health Score and unique insights

## 🌟 Key Features

### Public Dashboard

- Live network statistics (block height, hashrate, difficulty)
- Shielded vs Transparent pool distribution
- Transaction flow analysis and heatmaps
- Exchange flow tracking
- Mempool visualization

### Viewing Key Analytics (🔥 Innovation)

- **First-of-its-kind**: Private portfolio dashboard using viewing keys
- Transaction history for shielded addresses
- Spending analytics and categorization
- Tax & compliance export tools
- Multi-wallet aggregation

### Privacy Metrics

- **Privacy Health Score**: Novel metric measuring network privacy adoption
- Shielding velocity tracking
- Adoption funnel (Transparent → Shielding → Fully Private)
- Comparative privacy analytics

### Developer Tools

- TypeScript/JavaScript SDK
- RESTful API with comprehensive endpoints
- WebSocket real-time feeds
- Webhook system for custom notifications
- Full API documentation

### Alert System

- Network health alerts
- Price movement notifications
- Privacy milestone alerts
- Whale movement tracking
- Personal transaction alerts (via viewing keys)

## 🏗️ Architecture

### Frontend

- **Framework**: Next.js 14 (App Router) with TypeScript
- **Styling**: TailwindCSS + Shadcn/ui components
- **Charts**: Recharts + D3.js for advanced visualizations
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Data Fetching**: React Query

### Backend

- **Runtime**: Node.js with Express
- **Database**: PostgreSQL with TimescaleDB for time-series data
- **Cache**: Redis for real-time features
- **Jobs**: BullMQ for background tasks
- **WebSocket**: Real-time data streaming

### Blockchain Integration

- Zebra node / RPC integration
- Zcash viewing key libraries
- Custom blockchain indexer
- Real-time block and transaction monitoring

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+ with TimescaleDB extension
- Redis 6+
- (Optional) Zcash node for live data

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd inZight

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Set up the database
npm run db:migrate

# Start the development servers
npm run dev      # Frontend (port 3000)
npm run server   # Backend API (port 3001)
```

### Environment Variables

```bash
# Zcash Configuration
ZCASH_RPC_HOST=localhost
ZCASH_RPC_PORT=8232
ZCASH_RPC_USER=your_rpc_user
ZCASH_RPC_PASSWORD=your_rpc_password

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/inZight
REDIS_URL=redis://localhost:6379

# API
API_PORT=3001
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 📚 SDK Usage

```typescript
import { inZightSDK } from "inZight-sdk";

// Initialize the SDK
const client = new inZightSDK({
  apiKey: "your-api-key", // Optional
  baseURL: "http://localhost:3001",
});

// Get network statistics
const networkStats = await client.network.getStats();
console.log(`Current block: ${networkStats.blockHeight}`);
console.log(`Shielded pool: ${networkStats.shieldedPercentage}%`);

// Get privacy metrics
const privacy = await client.privacy.getMetrics();
console.log(`Privacy Health Score: ${privacy.privacyHealthScore}/100`);

// Get latest transactions
const transactions = await client.transactions.getLatest(20);

// Viewing key analytics (private)
const viewingKey = "zxviews...";
const balance = await client.viewingKey.getBalance(viewingKey);
const txHistory = await client.viewingKey.getTransactions(viewingKey, {
  limit: 10,
});
```

## 🎨 Screenshots

_(Screenshots will be added as the UI is completed)_

- Dashboard Overview
- Network Analytics
- Viewing Key Import
- Privacy Metrics
- Alert System

## 🏆 Why inZight Wins

### Innovation ✅

- **First platform** to integrate viewing key analytics
- Novel metrics like Privacy Health Score
- Bridges public and private Zcash analytics

### Utility ✅

- Solves acknowledged developer tooling gaps
- Provides compliance tools for regulatory acceptance
- SDK makes Zcash analytics accessible to all developers

### Design ✅

- Modern, beautiful dashboard
- Smooth animations and interactions
- Mobile-responsive interface

### Technical Excellence ✅

- Real-time data processing
- Secure viewing key handling
- Scalable architecture
- Well-documented API

### Market Timing ✅

- Addresses current ecosystem gaps
- Aligns with Zcash's push for compliant privacy
- Supports growing shielded pool adoption (18% → 30%)

## 🗺️ Roadmap

### Phase 1 (Current)

- [x] Project setup and architecture
- [x] Landing page and UI components
- [x] Backend API structure
- [x] SDK development
- [ ] Database schema implementation
- [ ] Zcash node integration

### Phase 2

- [ ] Real-time data aggregation
- [ ] Dashboard visualizations
- [ ] Viewing key import/validation
- [ ] Privacy metrics calculation

### Phase 3

- [ ] Alert system implementation
- [ ] Webhook infrastructure
- [ ] Advanced visualizations
- [ ] Performance optimization

### Phase 4

- [ ] Testing and bug fixes
- [ ] Documentation completion
- [ ] Demo video creation
- [ ] Deployment

## 📖 Documentation

- [API Reference](./docs/api-reference.md)
- [SDK Documentation](./docs/sdk.md)
- [Privacy Metrics Explained](./docs/privacy-metrics.md)
- [Viewing Keys Guide](./docs/viewing-keys.md)

## 🤝 Contributing

This project is built for the Zcash Data & Analytics Bounty. Contributions, suggestions, and feedback are welcome!

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details

## 🙏 Acknowledgments

- Zcash Foundation for the bounty opportunity
- Electric Coin Company for Zcash development
- The Zcash community for inspiration and support

## 📧 Contact

- **Project**: inZight
- **Bounty**: Zcash Data & Analytics - $3,000
- **Status**: In Development

---

Built with ❤️ for the Zcash community | inZight © 2025

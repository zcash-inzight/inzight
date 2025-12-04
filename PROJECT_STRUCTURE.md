# inZight Project Structure

```
inZight/
├── app/                          # Next.js 14 App Router
│   ├── layout.tsx               # Root layout with global styles
│   ├── page.tsx                 # Landing page ✨
│   ├── globals.css              # Global styles with Zcash theme
│   │
│   ├── dashboard/               # Main Analytics Dashboard
│   │   ├── layout.tsx          # Dashboard layout with navigation
│   │   └── page.tsx            # Real-time network analytics ✨
│   │
│   ├── analytics/               # Viewing Key Analytics (🔥 Innovation)
│   │   ├── layout.tsx          # Analytics layout
│   │   └── page.tsx            # Private transaction analytics ✨
│   │
│   ├── alerts/                  # Alert System
│   │   ├── layout.tsx          # Alerts layout
│   │   └── page.tsx            # Notifications & webhooks ✨
│   │
│   └── docs/                    # Documentation
│       ├── layout.tsx          # Docs layout
│       └── page.tsx            # API & SDK docs ✨
│
├── components/                  # Reusable React Components
│   ├── ui/                     # Base UI Components (Shadcn)
│   │   ├── button.tsx          # Button component
│   │   ├── card.tsx            # Card component
│   │   ├── tabs.tsx            # Tabs component
│   │   └── badge.tsx           # Badge component
│   │
│   ├── charts/                 # Data Visualization Components
│   │   ├── line-chart.tsx      # Line chart for trends
│   │   └── area-chart.tsx      # Area chart for distributions
│   │
│   ├── dashboard/              # Dashboard-Specific Components
│   │   ├── stat-card.tsx       # Metric display cards
│   │   └── recent-transactions.tsx  # Transaction list
│   │
│   └── navigation.tsx          # Main navigation component
│
├── lib/                        # Utilities & SDK
│   ├── utils.ts               # Formatting & utility functions
│   └── sdk/                   # inZight SDK
│       └── index.ts           # Complete TypeScript SDK ✨
│
├── server/                    # Backend API Server
│   ├── index.ts              # Express server with WebSocket ✨
│   └── db/                   # Database Layer
│       ├── schema.sql        # PostgreSQL schema with TimescaleDB ✨
│       └── index.ts          # Database connection & queries
│
├── types/                    # TypeScript Type Definitions
│   └── index.ts             # All interfaces & types ✨
│
├── public/                  # Static Assets
│   ├── icons/              # Icon files
│   └── images/             # Images and graphics
│
├── .env.local              # Environment variables (not in git)
├── .gitignore             # Git ignore rules
├── package.json           # Dependencies & scripts
├── tsconfig.json          # TypeScript configuration
├── next.config.ts         # Next.js configuration
├── tailwind.config.ts     # TailwindCSS configuration
├── postcss.config.mjs     # PostCSS configuration
├── README.md              # Main project documentation ✨
├── FEATURES.md            # Complete feature list ✨
└── PROJECT_STRUCTURE.md   # This file
```

## Key Files Explained

### Frontend (Next.js 14)

#### **app/page.tsx** - Landing Page

- Hero section with value proposition
- 6 feature cards (Network Analytics, Viewing Keys, Privacy Metrics, SDK, Alerts, Exchange Flows)
- Live stats preview
- Call-to-action sections

#### **app/dashboard/page.tsx** - Main Dashboard

- Real-time network statistics (WebSocket connected)
- 8 stat cards (Block height, Shielded pool %, Privacy score, Price, etc.)
- 3 interactive charts (Shielded trend, Privacy score, Network activity)
- Pool distribution visualization
- Recent transactions list

#### **app/analytics/page.tsx** - Viewing Key Analytics (Innovation!)

- Viewing key import interface with security warnings
- Private portfolio dashboard with balance
- Transaction history (received/sent filtering)
- Balance history chart
- Export tools (CSV, Tax, Income summary)

#### **app/alerts/page.tsx** - Alert System

- Alert dashboard with statistics
- Filterable alert list (all, unread, by type)
- Alert configuration interface
- Webhook management

#### **app/docs/page.tsx** - Documentation

- Quick start guide
- Complete API reference
- SDK usage examples
- Viewing keys explanation

### Components

#### **components/ui/** - Base Components

Reusable UI primitives built with Radix UI and Tailwind CSS

#### **components/charts/** - Visualization

- LineChartComponent: Time-series data visualization
- AreaChartComponent: Stacked area charts with gradients

#### **components/dashboard/** - Dashboard Components

- StatCard: Metric display with trend indicators
- RecentTransactions: Transaction list with type badges

#### **components/navigation.tsx** - Navigation

- Main app navigation bar
- Active route highlighting
- Responsive design

### Backend

#### **server/index.ts** - API Server

- Express.js REST API with 10+ endpoints
- WebSocket server for real-time updates
- CORS, Helmet, Compression middleware
- Mock data (ready for Zcash node integration)

#### **server/db/schema.sql** - Database

- PostgreSQL + TimescaleDB for time-series data
- 11 optimized tables
- Hypertables and continuous aggregates
- Proper indexing for performance

### SDK

#### **lib/sdk/index.ts** - Developer SDK

Complete TypeScript SDK with methods for:

- Network statistics
- Block & transaction queries
- Privacy metrics
- Viewing key analytics
- Price data

### Utilities

#### **lib/utils.ts** - Helper Functions

- `formatZEC()` - Format ZEC amounts
- `formatUSD()` - Format USD values
- `formatHash()` - Shorten transaction hashes
- `formatTimeAgo()` - Relative timestamps
- `formatPercentage()` - Format percentages
- `cn()` - Tailwind class merging

### Types

#### **types/index.ts** - TypeScript Definitions

Complete type system for:

- NetworkStats, PoolDistribution
- Transaction, Block
- PrivacyMetrics, ViewingKeyData
- Alert, ExchangeFlow
- PriceData, APIResponse

## Pages & Routes

- `/` - Landing page with features
- `/dashboard` - Main analytics dashboard
- `/analytics` - Viewing key private analytics
- `/alerts` - Alert system and notifications
- `/docs` - API and SDK documentation

## Tech Stack

### Frontend

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + Shadcn/ui
- **Charts**: Recharts + D3.js
- **Animations**: Framer Motion
- **State**: Zustand
- **Data Fetching**: React Query + Axios

### Backend

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL + TimescaleDB
- **Cache**: Redis
- **Jobs**: BullMQ
- **WebSocket**: ws package
- **Validation**: Zod

### DevOps

- **Version Control**: Git
- **Package Manager**: npm
- **Build Tool**: Next.js built-in
- **TypeScript**: Full type safety

## Development Workflow

1. **Start Backend API**:

   ```bash
   npm run server
   # Runs on http://localhost:3001
   ```

2. **Start Frontend**:

   ```bash
   npm run dev
   # Runs on http://localhost:3000
   ```

3. **Database Setup**:
   ```bash
   npm run db:migrate
   # Sets up PostgreSQL schema
   ```

## Features Implemented

✅ Landing page with features
✅ Real-time dashboard with WebSocket
✅ Viewing key analytics interface
✅ Alert system with notifications
✅ Complete API with 10+ endpoints
✅ Developer SDK with TypeScript
✅ Chart components (Line, Area)
✅ Database schema with TimescaleDB
✅ Navigation component
✅ Documentation pages
✅ Responsive design
✅ Dark mode support

## Next Steps

1. Integrate with real Zcash node
2. Implement viewing key cryptography
3. Calculate Privacy Health Score
4. Add advanced visualizations (heatmaps)
5. Implement authentication
6. Add testing
7. Deploy to production

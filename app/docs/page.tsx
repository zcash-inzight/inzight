"use client";

import { Book, Code, Eye, Shield, Zap, GitBranch } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Book className="w-8 h-8 text-zcash-gold" />
            <div>
              <h1 className="text-2xl font-bold">Documentation</h1>
              <p className="text-sm text-muted-foreground">
                Complete guide to using inZight API and SDK
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="quickstart" className="mb-8">
          <TabsList>
            <TabsTrigger value="quickstart">Quick Start</TabsTrigger>
            <TabsTrigger value="api">API Reference</TabsTrigger>
            <TabsTrigger value="sdk">SDK Guide</TabsTrigger>
            <TabsTrigger value="viewing-keys">Viewing Keys</TabsTrigger>
          </TabsList>

          <TabsContent value="quickstart" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Getting Started with inZight</CardTitle>
                <CardDescription>
                  Install and start using inZight in minutes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Installation</h3>
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                    <code>{`npm install inZight-sdk
# or
yarn add inZight-sdk`}</code>
                  </pre>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Basic Usage</h3>
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                    <code>{`import { inZightSDK } from 'inZight-sdk';

// Initialize the SDK
const client = new inZightSDK({
  apiKey: 'your-api-key',
  baseURL: 'https://api.inZight.io'
});

// Get network statistics
const stats = await client.network.getStats();
console.log(\`Block Height: \${stats.blockHeight}\`);
console.log(\`Shielded Pool: \${stats.shieldedPercentage}%\`);

// Get privacy metrics
const privacy = await client.privacy.getMetrics();
console.log(\`Privacy Health Score: \${privacy.privacyHealthScore}/100\`);`}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="card-hover">
                <CardHeader>
                  <Zap className="w-8 h-8 text-zcash-gold mb-2" />
                  <CardTitle className="text-lg">Real-Time Data</CardTitle>
                  <CardDescription>
                    Connect to WebSocket for live network updates
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="card-hover">
                <CardHeader>
                  <Eye className="w-8 h-8 text-zcash-gold mb-2" />
                  <CardTitle className="text-lg">Viewing Keys</CardTitle>
                  <CardDescription>
                    Analyze private transactions with viewing keys
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="card-hover">
                <CardHeader>
                  <Shield className="w-8 h-8 text-zcash-gold mb-2" />
                  <CardTitle className="text-lg">Privacy First</CardTitle>
                  <CardDescription>
                    Built with privacy and security in mind
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="api" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>API Endpoints</CardTitle>
                <CardDescription>
                  RESTful API for accessing Zcash network data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Code className="w-4 h-4" />
                    Network Statistics
                  </h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div>
                      <code className="text-sm">GET /api/v1/network/stats</code>
                      <p className="text-sm text-muted-foreground mt-1">
                        Get current network statistics including block height,
                        hash rate, and pool distribution
                      </p>
                    </div>
                    <div>
                      <code className="text-sm">
                        GET /api/v1/network/pool-distribution
                      </code>
                      <p className="text-sm text-muted-foreground mt-1">
                        Get distribution across transparent, sprout, sapling,
                        and orchard pools
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Blocks & Transactions</h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div>
                      <code className="text-sm">
                        GET /api/v1/blocks/latest?limit=10
                      </code>
                      <p className="text-sm text-muted-foreground mt-1">
                        Get latest blocks with optional limit parameter
                      </p>
                    </div>
                    <div>
                      <code className="text-sm">
                        GET /api/v1/transactions/latest?limit=20
                      </code>
                      <p className="text-sm text-muted-foreground mt-1">
                        Get latest transactions across all pools
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Privacy Metrics</h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div>
                      <code className="text-sm">
                        GET /api/v1/privacy/metrics
                      </code>
                      <p className="text-sm text-muted-foreground mt-1">
                        Get current privacy health score and shielding metrics
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Viewing Keys (Private)</h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div>
                      <code className="text-sm">
                        POST /api/v1/viewing-keys/balance
                      </code>
                      <p className="text-sm text-muted-foreground mt-1">
                        Get balance for a specific viewing key
                      </p>
                    </div>
                    <div>
                      <code className="text-sm">
                        POST /api/v1/viewing-keys/transactions
                      </code>
                      <p className="text-sm text-muted-foreground mt-1">
                        Get transaction history for a viewing key
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sdk" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>SDK Methods</CardTitle>
                <CardDescription>
                  Complete TypeScript SDK reference
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Network Methods</h3>
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{`// Get current network stats
const stats = await client.network.getStats();

// Get pool distribution
const pools = await client.network.getPoolDistribution();

// Get historical stats
const history = await client.network.getHistoricalStats('7d');`}</code>
                  </pre>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Privacy Methods</h3>
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{`// Get privacy metrics
const privacy = await client.privacy.getMetrics();

// Get privacy health trend
const trend = await client.privacy.getHealthTrend('7d');

// Get shielded pool adoption trend
const adoption = await client.privacy.getShieldedTrend('30d');`}</code>
                  </pre>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Viewing Key Methods</h3>
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{`// Import viewing key
await client.viewingKey.import('zxviews...', 'My Wallet');

// Get balance
const balance = await client.viewingKey.getBalance('zxviews...');

// Get transactions
const txs = await client.viewingKey.getTransactions('zxviews...', {
  limit: 20,
  offset: 0
});`}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="viewing-keys" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Understanding Viewing Keys</CardTitle>
                <CardDescription>
                  How to use viewing keys for private analytics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">What are Viewing Keys?</h3>
                  <p className="text-sm text-muted-foreground">
                    Viewing keys allow you to see the details of shielded
                    transactions without compromising the ability to spend the
                    funds. They provide read-only access to your shielded
                    transaction history.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Security</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    inZight processes viewing keys securely:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Keys are encrypted before storage</li>
                    <li>Never stored in plain text</li>
                    <li>Can be deleted at any time</li>
                    <li>Only you can access your data</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Use Cases</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Track your shielded portfolio balance</li>
                    <li>Generate tax reports for compliance</li>
                    <li>Analyze spending patterns</li>
                    <li>Export transaction history</li>
                    <li>Multi-wallet aggregation</li>
                  </ul>
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <p className="text-sm font-semibold mb-1">⚠️ Important</p>
                  <p className="text-sm text-muted-foreground">
                    Never share your spending key. Only use viewing keys for
                    analytics. Viewing keys cannot be used to spend your funds.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Additional Resources */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="card-hover">
            <CardHeader>
              <GitBranch className="w-8 h-8 text-zcash-gold mb-2" />
              <CardTitle>GitHub Repository</CardTitle>
              <CardDescription>
                View the source code, report issues, and contribute
              </CardDescription>
            </CardHeader>
            <CardContent>
              <code className="text-sm bg-muted px-2 py-1 rounded">
                github.com/inZight/inZight
              </code>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <Book className="w-8 h-8 text-zcash-gold mb-2" />
              <CardTitle>API Status</CardTitle>
              <CardDescription>
                Check the current status of inZight API services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-sm">All systems operational</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

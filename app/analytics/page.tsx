'use client';

import { useState, useEffect } from 'react';
import { Eye, Upload, TrendingUp, Calendar, DollarSign, FileText, Shield, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatCard } from '@/components/dashboard/stat-card';
import { LineChartComponent } from '@/components/charts/line-chart';
import { Badge } from '@/components/ui/badge';
import { formatZEC, formatUSD, formatTimeAgo, formatHash } from '@/lib/utils';

interface Transaction {
  txid: string;
  amount: number;
  memo?: string;
  confirmations: number;
  blockheight?: number;
  blocktime?: number;
  type: string;
}

export default function AnalyticsPage() {
  const [viewingKeyImported, setViewingKeyImported] = useState(false);
  const [viewingKey, setViewingKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Real data from API
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [priceData, setPriceData] = useState({ price: 42.50, volume24h: 0, marketCap: 0, change24h: 0 });

  // Fetch price data
  useEffect(() => {
    fetch('http://localhost:3001/api/v1/price')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setPriceData(data.data);
        }
      })
      .catch(err => console.error('Failed to fetch price:', err));
  }, []);

  const handleImportKey = async () => {
    if (!viewingKey.trim()) return;

    setLoading(true);
    setError(null);

    try {
      // Import viewing key
      const importRes = await fetch('http://localhost:3001/api/v1/viewing-keys/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewingKey: viewingKey.trim(), label: 'Imported Key' }),
      });

      const importData = await importRes.json();

      if (!importData.success) {
        throw new Error(importData.error || 'Failed to import viewing key');
      }

      // Get balance
      const balanceRes = await fetch('http://localhost:3001/api/v1/viewing-keys/balance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewingKey: viewingKey.trim() }),
      });

      const balanceData = await balanceRes.json();

      if (balanceData.success) {
        setBalance(balanceData.data.balance || 0);
      }

      // Get transactions
      const txRes = await fetch('http://localhost:3001/api/v1/viewing-keys/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewingKey: viewingKey.trim(), limit: 50 }),
      });

      const txData = await txRes.json();

      if (txData.success) {
        setTransactions(txData.data || []);
      }

      setViewingKeyImported(true);
    } catch (err: any) {
      setError(err.message || 'Failed to import viewing key');
      console.error('Import error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!viewingKeyImported) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <Eye className="w-8 h-8 text-zcash-gold" />
              <div>
                <h1 className="text-2xl font-bold">Viewing Key Analytics</h1>
                <p className="text-sm text-muted-foreground">
                  Private transaction analytics using viewing keys
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto">
            <Card className="border-zcash-gold/30">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-zcash-gold/10 flex items-center justify-center">
                  <Eye className="w-8 h-8 text-zcash-gold" />
                </div>
                <CardTitle className="text-2xl">Import Your Viewing Key</CardTitle>
                <CardDescription className="text-base">
                  Unlock private analytics for your shielded Zcash transactions using your viewing key.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && (
                  <div className="p-4 rounded-lg bg-destructive/10 border border-destructive flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold text-destructive">Import Failed</p>
                      <p className="text-sm text-destructive/90">{error}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium">Viewing Key</label>
                  <textarea
                    className="w-full min-h-[120px] p-3 rounded-md border bg-background font-mono text-sm resize-none"
                    placeholder="zxviews... or zregtestsapling..."
                    value={viewingKey}
                    onChange={(e) => setViewingKey(e.target.value)}
                    disabled={loading}
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter your Zcash viewing key to analyze your shielded transactions
                  </p>
                </div>

                <Button
                  onClick={handleImportKey}
                  className="w-full"
                  size="lg"
                  disabled={!viewingKey.trim() || loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Import Viewing Key
                    </>
                  )}
                </Button>

                <div className="pt-4 border-t">
                  <h3 className="font-semibold mb-3">What you&apos;ll get:</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-zcash-gold" />
                      Complete transaction history for shielded addresses
                    </li>
                    <li className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-zcash-gold" />
                      Balance tracking and spending analytics
                    </li>
                    <li className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-zcash-gold" />
                      Transaction details with memos
                    </li>
                    <li className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-zcash-gold" />
                      Privacy-preserving analytics
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-xs text-muted-foreground">
                    <strong>Security Note:</strong> Your viewing key is sent to the server to query blockchain data.
                    Viewing keys provide read-only access and cannot spend funds. Never share your spending key.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Calculate stats from real transactions
  const totalReceived = transactions
    .filter(tx => tx.type === 'received')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const receivedCount = transactions.filter(tx => tx.type === 'received').length;

  // For regtest, all transactions are received (sent transactions require z_listunspent)
  const balanceUSD = balance * priceData.price;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Eye className="w-8 h-8 text-zcash-gold" />
              <div>
                <h1 className="text-2xl font-bold">Private Analytics</h1>
                <p className="text-sm text-muted-foreground">
                  Viewing key: {formatHash(viewingKey, 6)}
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={() => {
              setViewingKeyImported(false);
              setBalance(0);
              setTransactions([]);
              setError(null);
            }}>
              Change Key
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Balance Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Balance"
            value={formatZEC(balance)}
            icon={<DollarSign className="w-4 h-4" />}
            description={formatUSD(balanceUSD)}
            className="border-zcash-gold/30"
          />
          <StatCard
            title="Total Received"
            value={formatZEC(totalReceived)}
            icon={<TrendingUp className="w-4 h-4" />}
            description={`${receivedCount} transactions`}
            trend="up"
          />
          <StatCard
            title="Transactions"
            value={transactions.length.toString()}
            icon={<FileText className="w-4 h-4" />}
            description="Total count"
          />
          <StatCard
            title="Privacy Score"
            value="100/100"
            icon={<Shield className="w-4 h-4" />}
            description="Fully shielded"
            trend="up"
          />
        </div>

        {/* Transaction History */}
        <Tabs defaultValue="all" className="mb-8">
          <TabsList>
            <TabsTrigger value="all">All Transactions ({transactions.length})</TabsTrigger>
            <TabsTrigger value="received">Received ({receivedCount})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>Complete history of your shielded transactions</CardDescription>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <div className="text-center py-12">
                    <Shield className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No transactions found</h3>
                    <p className="text-muted-foreground">
                      This viewing key has no transaction history yet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx, index) => (
                      <div
                        key={`${tx.txid}-${index}`}
                        className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant={tx.type === 'received' ? 'default' : 'secondary'}>
                              {tx.type === 'received' ? 'Received' : tx.type}
                            </Badge>
                            {tx.blocktime && (
                              <span className="text-xs text-muted-foreground">
                                {formatTimeAgo(new Date(tx.blocktime * 1000))}
                              </span>
                            )}
                            {tx.confirmations !== undefined && (
                              <span className="text-xs text-muted-foreground">
                                ({tx.confirmations} confirmations)
                              </span>
                            )}
                          </div>
                          <code className="text-xs font-mono text-muted-foreground">
                            {formatHash(tx.txid)}
                          </code>
                          {tx.memo && tx.memo.length > 0 && (
                            <p className="text-sm text-muted-foreground mt-1 italic">
                              &quot;{tx.memo}&quot;
                            </p>
                          )}
                          {tx.blockheight && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Block: {tx.blockheight}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-green-500">
                            +{formatZEC(tx.amount)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatUSD(tx.amount * priceData.price)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="received" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Received Transactions</CardTitle>
                <CardDescription>Incoming shielded transactions</CardDescription>
              </CardHeader>
              <CardContent>
                {receivedCount === 0 ? (
                  <div className="text-center py-12">
                    <TrendingUp className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No received transactions</h3>
                    <p className="text-muted-foreground">
                      No incoming transactions found for this viewing key.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transactions
                      .filter((tx) => tx.type === 'received')
                      .map((tx, index) => (
                        <div
                          key={`${tx.txid}-${index}`}
                          className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="default">Received</Badge>
                              {tx.blocktime && (
                                <span className="text-xs text-muted-foreground">
                                  {formatTimeAgo(new Date(tx.blocktime * 1000))}
                                </span>
                              )}
                            </div>
                            <code className="text-xs font-mono text-muted-foreground">
                              {formatHash(tx.txid)}
                            </code>
                          </div>
                          <div className="text-lg font-semibold text-green-500">
                            +{formatZEC(tx.amount)}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Export Tools */}
        <Card>
          <CardHeader>
            <CardTitle>Export & Compliance Tools</CardTitle>
            <CardDescription>
              Export your transaction history for tax reporting and compliance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button variant="outline" className="w-full" disabled>
                <FileText className="w-4 h-4 mr-2" />
                Export CSV (Coming Soon)
              </Button>
              <Button variant="outline" className="w-full" disabled>
                <Calendar className="w-4 h-4 mr-2" />
                Tax Report (Coming Soon)
              </Button>
              <Button variant="outline" className="w-full" disabled>
                <DollarSign className="w-4 h-4 mr-2" />
                Income Summary (Coming Soon)
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Export features are in development. They will allow you to generate tax reports and CSV exports.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Activity, TrendingUp, Shield, Zap, Database, Eye } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { LineChartComponent } from "@/components/charts/line-chart";
import { AreaChartComponent } from "@/components/charts/area-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  NetworkStats,
  Transaction,
  PrivacyMetrics,
  PriceData,
} from "@/types";
import {
  formatZEC,
  formatUSD,
  formatNumber,
  formatPercentage,
} from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function DashboardPage() {
  const [networkStats, setNetworkStats] = useState<NetworkStats | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [privacyMetrics, setPrivacyMetrics] = useState<PrivacyMetrics | null>(
    null
  );
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  // Mock historical data for charts
  const [timeRange, setTimeRange] = useState<"24H" | "7D" | "30D">("24H");
  const [historicalData, setHistoricalData] = useState<any[]>([]);

  // Fetch historical data when range changes
  useEffect(() => {
    const fetchHistoricalData = async () => {
      try {
        const response = await fetch(
          `http://localhost:3001/api/v1/analytics/historical?range=${timeRange}`
        );
        if (response.ok) {
          const data = await response.json();
          setHistoricalData(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch historical data:", error);
      }
    };

    fetchHistoricalData();
  }, [timeRange]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, txRes, privacyRes, priceRes] = await Promise.all([
          fetch("http://localhost:3001/api/v1/network/stats"),
          fetch("http://localhost:3001/api/v1/transactions/latest?limit=10"),
          fetch("http://localhost:3001/api/v1/privacy/metrics"),
          fetch("http://localhost:3001/api/v1/price"),
        ]);

        if (statsRes.ok) {
          const data = await statsRes.json();
          setNetworkStats(data.data);
        }

        if (txRes.ok) {
          const data = await txRes.json();
          setTransactions(data.data);
        }

        if (privacyRes.ok) {
          const data = await privacyRes.json();
          setPrivacyMetrics(data.data);
        }

        if (priceRes.ok) {
          const data = await priceRes.json();
          setPriceData(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast.error("Error fetching data", {
          description: "Failed to load dashboard data. Please try again later.",
        });
      }
    };

    fetchData();

    // WebSocket connection for real-time updates
    const ws = new WebSocket("ws://localhost:3001/ws");

    ws.onopen = () => {
      console.log("WebSocket connected");
      setWsConnected(true);
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "network-update" && message.data) {
        setNetworkStats((prev) => (prev ? { ...prev, ...message.data } : null));
      }
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setWsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, []);

  if (!networkStats || !privacyMetrics || !priceData) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-8 h-8 text-zcash-gold" />
                <div>
                  <h1 className="text-2xl font-bold">inZight Dashboard</h1>
                  <Skeleton className="h-4 w-48 mt-1" />
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-32" />
                </CardHeader>
              </Card>
            ))}
          </div>
          <Card className="mb-8">
            <CardHeader>
              <Skeleton className="h-6 w-48 mb-2" />
              <Skeleton className="h-4 w-96" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[350px] w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-zcash-gold" />
              <div>
                <h1 className="text-2xl font-bold">inZight Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                  Real-time Zcash Network Analytics
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  wsConnected ? "bg-green-500" : "bg-red-500"
                }`}
              />
              <span className="text-sm text-muted-foreground">
                {wsConnected ? "Live" : "Disconnected"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Block Height"
            value={networkStats.blockHeight.toLocaleString()}
            icon={<Database className="w-4 h-4" />}
            description="Current height"
            trend="up"
            change={0.01}
          />
          <StatCard
            title="Shielded Pool"
            value={formatPercentage(networkStats.shieldedPercentage)}
            icon={<Shield className="w-4 h-4" />}
            description={formatZEC(networkStats.shieldedPool)}
            trend="up"
            change={2.1}
            className="border-zcash-gold/30"
          />
          <StatCard
            title="Privacy Health Score"
            value={`${privacyMetrics.privacyHealthScore}/100`}
            icon={<Eye className="w-4 h-4" />}
            description="Network privacy metric"
            trend="up"
            change={1.5}
          />
          <StatCard
            title="ZEC Price"
            value={formatUSD(priceData.price)}
            icon={<TrendingUp className="w-4 h-4" />}
            description={`Vol: ${formatUSD(priceData.volume24h)}`}
            trend={priceData.change24h > 0 ? "up" : "down"}
            change={priceData.change24h}
          />
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Hash Rate"
            value={formatNumber(networkStats.hashRate) + " H/s"}
            icon={<Zap className="w-4 h-4" />}
            description="Network hash rate"
          />
          <StatCard
            title="Avg Block Time"
            value={`${networkStats.averageBlockTime}s`}
            icon={<Activity className="w-4 h-4" />}
            description="Average block time"
          />
          <StatCard
            title="TPS"
            value={networkStats.transactionsPerSecond.toFixed(2)}
            icon={<Activity className="w-4 h-4" />}
            description="Transactions per second"
          />
          <StatCard
            title="Shielding Velocity"
            value={formatNumber(privacyMetrics.shieldingVelocity)}
            icon={<TrendingUp className="w-4 h-4" />}
            description="ZEC/day entering shields"
            trend="up"
            change={5.2}
          />
        </div>

        {/* Charts Section */}
        <Tabs defaultValue="shielded" className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <TabsList>
              <TabsTrigger value="shielded">Shielded Pool Trend</TabsTrigger>
              <TabsTrigger value="privacy">Privacy Health Score</TabsTrigger>
              <TabsTrigger value="network">Network Activity</TabsTrigger>
            </TabsList>

            <div className="flex bg-secondary/50 rounded-lg p-1 ml-auto">
              {(["24H", "7D", "30D"] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 text-sm rounded-md transition-all ${
                    timeRange === range
                      ? "bg-background shadow-sm text-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          <TabsContent value="shielded" className="mt-6">
            <AreaChartComponent
              title="Shielded Pool Adoption"
              description="Historical trend of shielded pool percentage over the last 24 hours"
              data={historicalData}
              dataKeys={[
                {
                  key: "shieldedPercentage",
                  color: "#F4B728",
                  name: "Shielded %",
                },
              ]}
              height={350}
              timeRange={timeRange}
            />
          </TabsContent>

          <TabsContent value="privacy" className="mt-6">
            <LineChartComponent
              title="Privacy Health Score"
              description="Network-wide privacy adoption metric"
              data={historicalData}
              dataKeys={[
                {
                  key: "privacyScore",
                  color: "#10b981",
                  name: "Privacy Score",
                },
              ]}
              height={350}
              timeRange={timeRange}
            />
          </TabsContent>

          <TabsContent value="network" className="mt-6">
            <LineChartComponent
              title="Network Activity"
              description="Transactions per second over time"
              data={historicalData}
              dataKeys={[{ key: "tps", color: "#3b82f6", name: "TPS" }]}
              height={350}
              timeRange={timeRange}
            />
          </TabsContent>
        </Tabs>

        {/* Pool Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Pool Distribution</CardTitle>
              <CardDescription>
                Distribution of ZEC across different pools
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Transparent</span>
                    <span className="text-sm text-muted-foreground">
                      {formatZEC(networkStats.transparentPool)}
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div
                      className="bg-gray-500 h-2 rounded-full"
                      style={{
                        width: `${100 - networkStats.shieldedPercentage}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">
                      Shielded (All Pools)
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {formatZEC(networkStats.shieldedPool)}
                    </span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div
                      className="bg-zcash-gold h-2 rounded-full"
                      style={{ width: `${networkStats.shieldedPercentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Privacy Metrics</CardTitle>
              <CardDescription>
                Advanced privacy adoption indicators
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Fully Shielded TX</span>
                  <span className="text-sm font-semibold">
                    {formatPercentage(privacyMetrics.fullyShieldedTxPercentage)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Avg Shielded Value</span>
                  <span className="text-sm font-semibold">
                    {formatZEC(privacyMetrics.averageShieldedValue)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Unique Shielded Addresses</span>
                  <span className="text-sm font-semibold">
                    {privacyMetrics.uniqueShieldedAddresses.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Shielding Velocity</span>
                  <span className="text-sm font-semibold">
                    {formatNumber(privacyMetrics.shieldingVelocity)} ZEC/day
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions */}
        <RecentTransactions transactions={transactions} />
      </div>
    </div>
  );
}

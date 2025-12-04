"use client";

import Link from "next/link";
import {
  Shield,
  TrendingUp,
  Activity,
  Eye,
  Database,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-zcash-gold/5">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16 animate-fade-in">
          <div className="flex items-center justify-center mb-6">
            <Shield className="w-16 h-16 text-zcash-gold" />
          </div>
          <h1 className="text-6xl font-bold mb-4">
            <span className="text-gradient">inZight</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            The Complete Zcash Privacy Analytics Platform
          </p>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
            First-of-its-kind platform bridging public network analytics with
            private viewing key insights. Real-time monitoring, developer SDKs,
            and novel privacy metrics for the Zcash ecosystem.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/dashboard">
              <Button size="lg" className="text-lg">
                Launch Dashboard
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="text-lg">
              View Documentation
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <Card className="card-hover">
            <CardHeader>
              <Activity className="w-10 h-10 text-zcash-gold mb-2" />
              <CardTitle>Real-Time Network Analytics</CardTitle>
              <CardDescription>
                Monitor block production, transaction volume, mining stats, and
                network health in real-time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Live network statistics</li>
                <li>• Pool distribution tracking</li>
                <li>• Transaction heatmaps</li>
                <li>• Mempool visualization</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="card-hover border-zcash-gold/50">
            <CardHeader>
              <Eye className="w-10 h-10 text-zcash-gold mb-2" />
              <CardTitle>Viewing Key Analytics</CardTitle>
              <CardDescription className="font-semibold">
                🌟 First-of-its-kind private transaction analytics using viewing
                keys
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Private portfolio dashboard</li>
                <li>• Transaction history analysis</li>
                <li>• Tax & compliance exports</li>
                <li>• Multi-wallet aggregation</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <TrendingUp className="w-10 h-10 text-zcash-gold mb-2" />
              <CardTitle>Privacy Health Metrics</CardTitle>
              <CardDescription>
                Novel metrics measuring Zcash network privacy adoption and
                trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Privacy Health Score</li>
                <li>• Shielding velocity tracking</li>
                <li>• Adoption funnel analysis</li>
                <li>• Comparative privacy metrics</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <Database className="w-10 h-10 text-zcash-gold mb-2" />
              <CardTitle>Developer SDK & API</CardTitle>
              <CardDescription>
                Easy-to-use SDK and REST API for integrating Zcash analytics
                into your applications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• TypeScript/JavaScript SDK</li>
                <li>• RESTful API endpoints</li>
                <li>• WebSocket real-time feeds</li>
                <li>• Comprehensive documentation</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <AlertCircle className="w-10 h-10 text-zcash-gold mb-2" />
              <CardTitle>Smart Alert System</CardTitle>
              <CardDescription>
                Customizable alerts and webhooks for network events, price
                movements, and transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Network event notifications</li>
                <li>• Whale movement alerts</li>
                <li>• Personal transaction alerts</li>
                <li>• Developer webhooks</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <Shield className="w-10 h-10 text-zcash-gold mb-2" />
              <CardTitle>Exchange Flow Tracking</CardTitle>
              <CardDescription>
                Monitor major exchange wallets and predict market movements from
                flow patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Exchange inflow/outflow</li>
                <li>• Pressure index calculation</li>
                <li>• Historical flow patterns</li>
                <li>• Market sentiment signals</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Stats Preview */}
        <div className="grid md:grid-cols-4 gap-6 mb-16">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Network Height</CardDescription>
              <CardTitle className="text-3xl">2,847,392</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Shielded Pool</CardDescription>
              <CardTitle className="text-3xl text-zcash-gold">28.5%</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Privacy Health Score</CardDescription>
              <CardTitle className="text-3xl text-green-500">73/100</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>24h Transactions</CardDescription>
              <CardTitle className="text-3xl">45,329</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <Card className="bg-gradient-to-r from-zcash-gold/10 to-zcash-gold/5 border-zcash-gold/50">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl mb-2">
              Ready to Explore Zcash Analytics?
            </CardTitle>
            <CardDescription className="text-base">
              Join the future of privacy-preserving blockchain analytics. Built
              for the Zcash Data & Analytics Bounty.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-4">
            <Button size="lg">Get Started</Button>
            <Button size="lg" variant="outline">
              GitHub Repository
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-muted-foreground">
        <p>Built with ❤️ for the Zcash community | inZight © 2025</p>
      </footer>
    </main>
  );
}

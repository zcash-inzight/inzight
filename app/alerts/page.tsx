"use client";

import { useState } from "react";
import {
  Bell,
  TrendingUp,
  Shield,
  Activity,
  DollarSign,
  Plus,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatTimeAgo } from "@/lib/utils";
import type { Alert } from "@/types";

export default function AlertsPage() {
  const [alerts] = useState<Alert[]>([
    {
      id: "1",
      type: "privacy",
      title: "Shielded Pool Milestone",
      message: "Shielded pool has reached 30% of total supply!",
      severity: "info",
      timestamp: new Date(Date.now() - 3600000),
      read: false,
    },
    {
      id: "2",
      type: "network",
      title: "Block Time Increase",
      message: "Average block time has increased to 85 seconds",
      severity: "warning",
      timestamp: new Date(Date.now() - 7200000),
      read: false,
    },
    {
      id: "3",
      type: "price",
      title: "Price Alert",
      message: "ZEC price has increased by 5% in the last hour",
      severity: "info",
      timestamp: new Date(Date.now() - 10800000),
      read: true,
    },
    {
      id: "4",
      type: "whale",
      title: "Large Transaction Detected",
      message: "10,000 ZEC moved from exchange to shielded pool",
      severity: "info",
      timestamp: new Date(Date.now() - 14400000),
      read: true,
    },
  ]);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "network":
        return <Activity className="w-4 h-4" />;
      case "price":
        return <DollarSign className="w-4 h-4" />;
      case "privacy":
        return <Shield className="w-4 h-4" />;
      case "whale":
        return <TrendingUp className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "error":
        return "text-red-500";
      case "warning":
        return "text-yellow-500";
      default:
        return "text-blue-500";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-8 h-8 text-zcash-gold" />
              <div>
                <h1 className="text-2xl font-bold">Alerts & Notifications</h1>
                <p className="text-sm text-muted-foreground">
                  Stay informed about network events and market movements
                </p>
              </div>
            </div>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Alert
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Alert Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Alerts</CardDescription>
              <CardTitle className="text-3xl">{alerts.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Unread</CardDescription>
              <CardTitle className="text-3xl text-zcash-gold">
                {alerts.filter((a) => !a.read).length}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Subscriptions</CardDescription>
              <CardTitle className="text-3xl">12</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Webhooks</CardDescription>
              <CardTitle className="text-3xl">3</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Alert List */}
        <Tabs defaultValue="all" className="mb-8">
          <TabsList>
            <TabsTrigger value="all">All Alerts</TabsTrigger>
            <TabsTrigger value="unread">Unread</TabsTrigger>
            <TabsTrigger value="network">Network</TabsTrigger>
            <TabsTrigger value="price">Price</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Alerts</CardTitle>
                <CardDescription>All notifications and events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={cn(
                        "p-4 rounded-lg border transition-colors",
                        !alert.read
                          ? "bg-zcash-gold/5 border-zcash-gold/30"
                          : "bg-card hover:bg-accent/50"
                      )}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div
                            className={cn(
                              "mt-1",
                              getSeverityColor(alert.severity)
                            )}
                          >
                            {getAlertIcon(alert.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">{alert.title}</h3>
                              <Badge variant="outline" className="text-xs">
                                {alert.type}
                              </Badge>
                              {!alert.read && (
                                <Badge variant="default" className="text-xs">
                                  New
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {alert.message}
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {formatTimeAgo(alert.timestamp)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="unread" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Unread Alerts</CardTitle>
                <CardDescription>
                  Notifications you haven't seen yet
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts
                    .filter((a) => !a.read)
                    .map((alert) => (
                      <div
                        key={alert.id}
                        className="p-4 rounded-lg border bg-zcash-gold/5 border-zcash-gold/30"
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={cn(
                              "mt-1",
                              getSeverityColor(alert.severity)
                            )}
                          >
                            {getAlertIcon(alert.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">{alert.title}</h3>
                              <Badge variant="outline" className="text-xs">
                                {alert.type}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {alert.message}
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {formatTimeAgo(alert.timestamp)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Alert Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Alert Subscriptions</CardTitle>
              <CardDescription>
                Configure which alerts you want to receive
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    name: "Network Events",
                    description: "Block time changes, difficulty adjustments",
                  },
                  {
                    name: "Price Movements",
                    description: "Significant price changes",
                  },
                  {
                    name: "Privacy Milestones",
                    description: "Shielded pool growth, adoption metrics",
                  },
                  {
                    name: "Whale Activity",
                    description: "Large transactions and movements",
                  },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div>
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                    <input type="checkbox" defaultChecked className="w-4 h-4" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Webhook Configuration</CardTitle>
              <CardDescription>
                Integrate alerts with your applications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-sm">Production Webhook</p>
                    <Badge variant="default">Active</Badge>
                  </div>
                  <code className="text-xs font-mono text-muted-foreground block mb-2">
                    https://api.example.com/webhooks/inZight
                  </code>
                  <p className="text-xs text-muted-foreground">
                    Events: network, price, privacy
                  </p>
                </div>

                <Button variant="outline" className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Webhook
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

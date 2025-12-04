"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Activity, Eye, Bell, Book } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Activity },
  { name: "Analytics", href: "/analytics", icon: Eye },
  { name: "Alerts", href: "/alerts", icon: Bell },
  { name: "Docs", href: "/docs", icon: Book },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="border-b bg-card">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-zcash-gold" />
            <span className="font-bold text-xl">inZight</span>
          </Link>

          <div className="flex items-center gap-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-zcash-gold text-zcash-black"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatHash, formatZEC, formatTimeAgo } from '@/lib/utils';
import type { Transaction } from '@/types';
import { ExternalLink } from 'lucide-react';

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const getTypeBadge = (type: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      transparent: { variant: 'secondary', label: 'Transparent' },
      shielding: { variant: 'default', label: 'Shielding' },
      deshielding: { variant: 'outline', label: 'Deshielding' },
      shielded: { variant: 'default', label: 'Shielded' },
    };

    const config = variants[type] || variants.transparent;
    return (
      <Badge variant={config.variant} className="text-xs">
        {config.label}
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>Latest transactions on the Zcash network</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div
              key={tx.txid}
              className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <a
                    href={`https://blockchair.com/zcash/transaction/${tx.txid}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-zcash-gold transition-colors"
                  >
                    <code className="text-sm font-mono">{formatHash(tx.txid)}</code>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>Block {tx.blockHeight.toLocaleString()}</span>
                  <span>•</span>
                  <span>{formatTimeAgo(new Date(tx.timestamp))}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {getTypeBadge(tx.type)}
                <div className="text-right">
                  <div className="text-sm font-semibold">{formatZEC(tx.value)}</div>
                  <div className="text-xs text-muted-foreground">Fee: {formatZEC(tx.fee)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

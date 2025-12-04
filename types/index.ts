export interface NetworkStats {
  blockHeight: number;
  difficulty: number;
  hashRate: number;
  totalSupply: number;
  circulatingSupply: number;
  transparentPool: number;
  shieldedPool: number;
  shieldedPercentage: number;
  averageBlockTime: number;
  transactionsPerSecond: number;
  timestamp: Date;
}

export interface PoolDistribution {
  transparent: number;
  sprout: number;
  sapling: number;
  orchard: number;
  timestamp: Date;
}

export interface Transaction {
  txid: string;
  blockHeight: number;
  timestamp: Date;
  type: 'transparent' | 'shielding' | 'deshielding' | 'shielded';
  value: number;
  fee: number;
  inputs: number;
  outputs: number;
}

export interface Block {
  height: number;
  hash: string;
  timestamp: Date;
  transactions: number;
  size: number;
  miner: string;
  difficulty: number;
  reward: number;
}

export interface PrivacyMetrics {
  privacyHealthScore: number;
  fullyShieldedTxPercentage: number;
  shieldingVelocity: number;
  averageShieldedValue: number;
  uniqueShieldedAddresses: number;
  timestamp: Date;
}

export interface ViewingKeyData {
  viewingKey: string;
  balance: number;
  transactions: PrivateTransaction[];
  address: string;
}

export interface PrivateTransaction {
  txid: string;
  timestamp: Date;
  type: 'received' | 'sent';
  amount: number;
  memo?: string;
  fee: number;
}

export interface Alert {
  id: string;
  type: 'network' | 'price' | 'privacy' | 'whale' | 'personal';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
}

export interface ExchangeFlow {
  exchange: string;
  address: string;
  inflow: number;
  outflow: number;
  netFlow: number;
  timestamp: Date;
}

export interface PriceData {
  price: number;
  volume24h: number;
  marketCap: number;
  change24h: number;
  timestamp: Date;
}

export interface ChartDataPoint {
  timestamp: number;
  value: number;
  label?: string;
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  timestamp: Date;
}

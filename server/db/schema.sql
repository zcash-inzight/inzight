-- inZight Database Schema

-- Network Statistics Table (TimescaleDB hypertable)
CREATE TABLE IF NOT EXISTS network_stats (
    id SERIAL,
    block_height BIGINT NOT NULL,
    difficulty NUMERIC NOT NULL,
    hash_rate NUMERIC NOT NULL,
    total_supply NUMERIC NOT NULL,
    circulating_supply NUMERIC NOT NULL,
    transparent_pool NUMERIC NOT NULL,
    shielded_pool NUMERIC NOT NULL,
    shielded_percentage NUMERIC NOT NULL,
    average_block_time NUMERIC NOT NULL,
    transactions_per_second NUMERIC NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, timestamp)
);

-- Convert to hypertable for time-series optimization
SELECT create_hypertable('network_stats', 'timestamp', if_not_exists => TRUE);

-- Pool Distribution Table
CREATE TABLE IF NOT EXISTS pool_distribution (
    id SERIAL,
    transparent NUMERIC NOT NULL,
    sprout NUMERIC NOT NULL,
    sapling NUMERIC NOT NULL,
    orchard NUMERIC NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, timestamp)
);

SELECT create_hypertable('pool_distribution', 'timestamp', if_not_exists => TRUE);

-- Blocks Table
CREATE TABLE IF NOT EXISTS blocks (
    height BIGINT PRIMARY KEY,
    hash VARCHAR(64) UNIQUE NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL,
    transactions INT NOT NULL,
    size INT NOT NULL,
    miner VARCHAR(100),
    difficulty NUMERIC NOT NULL,
    reward NUMERIC NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blocks_timestamp ON blocks(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_blocks_hash ON blocks(hash);

-- Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    txid VARCHAR(64) PRIMARY KEY,
    block_height BIGINT NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('transparent', 'shielding', 'deshielding', 'shielded')),
    value NUMERIC NOT NULL,
    fee NUMERIC NOT NULL,
    inputs INT NOT NULL,
    outputs INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    FOREIGN KEY (block_height) REFERENCES blocks(height)
);

CREATE INDEX IF NOT EXISTS idx_transactions_block ON transactions(block_height);
CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON transactions(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);

-- Privacy Metrics Table
CREATE TABLE IF NOT EXISTS privacy_metrics (
    id SERIAL,
    privacy_health_score NUMERIC NOT NULL,
    fully_shielded_tx_percentage NUMERIC NOT NULL,
    shielding_velocity NUMERIC NOT NULL,
    average_shielded_value NUMERIC NOT NULL,
    unique_shielded_addresses BIGINT NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, timestamp)
);

SELECT create_hypertable('privacy_metrics', 'timestamp', if_not_exists => TRUE);

-- Exchange Flow Table
CREATE TABLE IF NOT EXISTS exchange_flows (
    id SERIAL,
    exchange VARCHAR(100) NOT NULL,
    address VARCHAR(100) NOT NULL,
    inflow NUMERIC NOT NULL,
    outflow NUMERIC NOT NULL,
    net_flow NUMERIC NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, timestamp)
);

SELECT create_hypertable('exchange_flows', 'timestamp', if_not_exists => TRUE);
CREATE INDEX IF NOT EXISTS idx_exchange_flows_exchange ON exchange_flows(exchange);

-- Price Data Table
CREATE TABLE IF NOT EXISTS price_data (
    id SERIAL,
    price NUMERIC NOT NULL,
    volume_24h NUMERIC NOT NULL,
    market_cap NUMERIC NOT NULL,
    change_24h NUMERIC NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, timestamp)
);

SELECT create_hypertable('price_data', 'timestamp', if_not_exists => TRUE);

-- Alerts Table
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) NOT NULL CHECK (type IN ('network', 'price', 'privacy', 'whale', 'personal')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(10) NOT NULL CHECK (severity IN ('info', 'warning', 'error')),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read BOOLEAN DEFAULT FALSE,
    user_id VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts(type);
CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_timestamp ON alerts(timestamp DESC);

-- Webhook Subscriptions Table
CREATE TABLE IF NOT EXISTS webhook_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    webhook_url VARCHAR(500) NOT NULL,
    event_types TEXT[] NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_webhooks_user ON webhook_subscriptions(user_id);

-- Viewing Keys Table (encrypted storage)
CREATE TABLE IF NOT EXISTS viewing_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    encrypted_key TEXT NOT NULL,
    address VARCHAR(100) NOT NULL,
    label VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_viewing_keys_user ON viewing_keys(user_id);

-- API Keys Table
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    key_hash VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(100),
    rate_limit INT DEFAULT 1000,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_used_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON api_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_api_keys_user ON api_keys(user_id);

-- Create continuous aggregates for performance
CREATE MATERIALIZED VIEW IF NOT EXISTS network_stats_hourly
WITH (timescaledb.continuous) AS
SELECT
    time_bucket('1 hour', timestamp) AS hour,
    AVG(block_height) as avg_block_height,
    AVG(shielded_percentage) as avg_shielded_percentage,
    AVG(transactions_per_second) as avg_tps,
    AVG(hash_rate) as avg_hash_rate
FROM network_stats
GROUP BY hour;

CREATE MATERIALIZED VIEW IF NOT EXISTS privacy_metrics_daily
WITH (timescaledb.continuous) AS
SELECT
    time_bucket('1 day', timestamp) AS day,
    AVG(privacy_health_score) as avg_privacy_score,
    AVG(fully_shielded_tx_percentage) as avg_shielded_tx_pct,
    AVG(shielding_velocity) as avg_shielding_velocity
FROM privacy_metrics
GROUP BY day;

-- Add refresh policies
SELECT add_continuous_aggregate_policy('network_stats_hourly',
    start_offset => INTERVAL '3 hours',
    end_offset => INTERVAL '1 hour',
    schedule_interval => INTERVAL '1 hour');

SELECT add_continuous_aggregate_policy('privacy_metrics_daily',
    start_offset => INTERVAL '3 days',
    end_offset => INTERVAL '1 day',
    schedule_interval => INTERVAL '1 day');

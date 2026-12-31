-- Extracted from WhatsApp message 82
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    currency VARCHAR(3) NOT NULL,
    balance NUMERIC(20,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, currency)
);

CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    transaction_type VARCHAR(50) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    amount NUMERIC(20,2) NOT NULL,
    status VARCHAR(30) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Extracted from WhatsApp message 96
CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES users(id),

    currency VARCHAR(3) NOT NULL
      CHECK (currency IN ('NGN', 'USD')),

    balance NUMERIC(20,2) NOT NULL DEFAULT 0
      CHECK (balance >= 0),

    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, currency)
);

CREATE TABLE wallet_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    wallet_id UUID NOT NULL REFERENCES wallets(id),

    reference VARCHAR(100) UNIQUE NOT NULL,

    entry_type VARCHAR(20) NOT NULL
      CHECK (entry_type IN ('credit', 'debit')),

    amount NUMERIC(20,2) NOT NULL
      CHECK (amount > 0),

    description TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- Extracted from WhatsApp message 99
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES users(id),

    reference VARCHAR(100) UNIQUE NOT NULL,

    transaction_type VARCHAR(30) NOT NULL
      CHECK (transaction_type IN (
        'deposit',
        'withdrawal',
        'exchange',
        'purchase'
      )),

    currency VARCHAR(3) NOT NULL
      CHECK (currency IN ('NGN', 'USD')),

    amount NUMERIC(20,2) NOT NULL
      CHECK (amount > 0),

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
      CHECK (status IN (
        'pending',
        'processing',
        'completed',
        'failed',
        'cancelled'
      )),

    description TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_transactions_user
ON transactions(user_id, created_at DESC);


-- Extracted from WhatsApp message 102
CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID UNIQUE NOT NULL REFERENCES users(id),

    role VARCHAR(20) NOT NULL
      CHECK (role IN ('owner', 'manager', 'support')),

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    admin_id UUID NOT NULL REFERENCES admins(id),

    action VARCHAR(100) NOT NULL,

    details JSONB,

    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- Extracted from WhatsApp message 104
CREATE TABLE exchange_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES users(id),

    reference VARCHAR(100) UNIQUE NOT NULL,

    service_type VARCHAR(30) NOT NULL
      CHECK (service_type IN (
        'crypto',
        'gift_card',
        'usd_to_ngn',
        'ngn_to_usd'
      )),

    source_currency VARCHAR(10) NOT NULL,

    target_currency VARCHAR(10) NOT NULL,

    source_amount NUMERIC(20,2) NOT NULL
      CHECK (source_amount > 0),

    quoted_rate NUMERIC(20,8),

    target_amount NUMERIC(20,2),

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
      CHECK (status IN (
        'pending',
        'under_review',
        'approved',
        'rejected',
        'completed'
      )),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_exchange_user
ON exchange_orders(user_id, created_at DESC);


-- Extracted from WhatsApp message 110
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL REFERENCES users(id),

    title VARCHAR(150) NOT NULL,

    message TEXT NOT NULL,

    notification_type VARCHAR(30) NOT NULL
      CHECK (notification_type IN (
        'deposit',
        'withdrawal',
        'exchange',
        'security',
        'general'
      )),

    is_read BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user
ON notifications(user_id, created_at DESC);


-- Extracted from WhatsApp message 118
CREATE DATABASE ms_trade;


-- Extracted from WhatsApp message 119
const { Pool } = require("pg");
require("dotenv").config();


-- Extracted from WhatsApp message 121
CREATE TABLE wallets (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    currency VARCHAR(3) NOT NULL
        CHECK (currency IN ('NGN', 'USD')),
    balance NUMERIC(20,2) NOT NULL DEFAULT 0
        CHECK (balance >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, currency)
);

CREATE TABLE wallet_transactions (
    id BIGSERIAL PRIMARY KEY,
    wallet_id BIGINT NOT NULL REFERENCES wallets(id),
    reference UUID UNIQUE NOT NULL,
    type VARCHAR(20) NOT NULL,
    amount NUMERIC(20,2) NOT NULL CHECK (amount > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- Extracted from WhatsApp message 123
CREATE TABLE data_bundles (
    id BIGSERIAL PRIMARY KEY,
    network VARCHAR(20) NOT NULL,
    category VARCHAR(30) NOT NULL,
    data_size VARCHAR(20) NOT NULL,
    validity VARCHAR(50) NOT NULL,
    price NUMERIC(12,2) NOT NULL CHECK (price > 0),
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(network, category, data_size, validity, price)
);

INSERT INTO data_bundles
(network, category, data_size, validity, price)
VALUES

-- MTN SME
('MTN','SME','500MB','7 days',270),
('MTN','SME','1GB','7 days',394.90),
('MTN','SME','1GB','30 days',530),
('MTN','SME','1GB','30 days',550),
('MTN','SME','2GB','Monthly',850),
('MTN','SME','3GB','30 days',1110),
('MTN','SME','5GB','30 days',1660),

-- GLO SME
('GLO','SME','500MB','14 days - Night',190),
('GLO','SME','1GB','3 days',340),
('GLO','SME','1GB','7 days',356),
('GLO','SME','1GB','14 days - Night',360),
('GLO','SME','3GB','3 days',1020),
('GLO','SME','3GB','7 days',1080),
('GLO','SME','3GB','14 days - Night',1080),
('GLO','SME','5GB','3 days',1700),
('GLO','SME','5GB','7 days',1785),
('GLO','SME','5GB','14 days - Night',1785),
('GLO','SME','10GB','14 days - Night',3570),

-- AIRTEL SME
('AIRTEL','SME','300MB','7 days',125),
('AIRTEL','SME','500MB','7 days',195),
('AIRTEL','SME','1GB','30 days',380),
('AIRTEL','SME','2GB','30 days',900),
('AIRTEL','SME','3GB','30 days',1350),
('AIRTEL','SME','5GB','30 days',2250),
('AIRTEL','SME','10GB','30 days',4500),
('AIRTEL','SME','18GB','7 days',6000),
('AIRTEL','SME','15GB','30 days',6750),
('AIRTEL','SME','25GB','30 days',8000),
('AIRTEL','SME','20GB','30 days',9000),

-- T2 MONTHLY
('T2','MONTHLY','500MB','30 days',250),
('T2','MONTHLY','1GB','30 days',500),
('T2','MONTHLY','2GB','30 days',1000),
('T2','MONTHLY','3GB','30 days',1500),
('T2','MONTHLY','4GB','30 days',2000),
('T2','MONTHLY','5GB','30 days',2500),
('T2','MONTHLY','10GB','30 days',5000),

-- VITEL DAILY
('VITEL','DAILY','75MB','Daily plan',79),
('VITEL','DAILY','110MB','1 day',94),
('VITEL','DAILY','120MB','Daily plan',105),
('VITEL','DAILY','230MB','Daily plan',210),
('VITEL','DAILY','250MB','1 day',236),
('VITEL','DAILY','500MB','Daily plan',368),
('VITEL','DAILY','1.5GB','2 Daily plan',630),
('VITEL','DAILY','2.5GB','2 Daily plan',945),
('VITEL','DAILY','3.2GB','2 Daily plan',1050)

ON CONFLICT DO NOTHING;


-- Extracted from WhatsApp message 124
CREATE TABLE airtime_transactions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    network VARCHAR(20) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    reference UUID UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- Extracted from WhatsApp message 125
CREATE TABLE gift_card_categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    active BOOLEAN DEFAULT TRUE
);

CREATE TABLE gift_card_rates (
    id BIGSERIAL PRIMARY KEY,
    category_id BIGINT REFERENCES gift_card_categories(id),
    card_currency VARCHAR(3) NOT NULL,
    card_type VARCHAR(30) NOT NULL,
    rate NUMERIC(12,2) NOT NULL CHECK (rate > 0),
    rate_date DATE NOT NULL DEFAULT CURRENT_DATE,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by BIGINT REFERENCES users(id)
);

CREATE TABLE gift_card_submissions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    category_id BIGINT REFERENCES gift_card_categories(id),
    card_currency VARCHAR(3) NOT NULL,
    card_value NUMERIC(12,2) NOT NULL,
    expected_payout NUMERIC(20,2),
    rate_id BIGINT REFERENCES gift_card_rates(id),
    status VARCHAR(30) DEFAULT 'pending_review',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO gift_card_categories (name)
VALUES
('Steam'),
('Apple / iTunes'),
('Razer Gold'),
('Sephora'),
('Amazon'),
('Google Play'),
('Xbox'),
('Foot Locker'),
('AMEX'),
('Visa Prepaid'),
('eBay'),
('Macy''s'),
('Nike')
ON CONFLICT (name) DO NOTHING;


-- Extracted from WhatsApp message 126
CREATE TABLE crypto_assets (
    id BIGSERIAL PRIMARY KEY,
    symbol VARCHAR(15) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    active BOOLEAN DEFAULT TRUE
);

CREATE TABLE crypto_quotes (
    id BIGSERIAL PRIMARY KEY,
    asset_id BIGINT REFERENCES crypto_assets(id),
    currency VARCHAR(3) NOT NULL DEFAULT 'NGN',
    buy_rate NUMERIC(24,8) NOT NULL,
    sell_rate NUMERIC(24,8) NOT NULL,
    source VARCHAR(100) NOT NULL,
    quoted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    CHECK (buy_rate > 0),
    CHECK (sell_rate > 0),
    CHECK (expires_at > quoted_at)
);

CREATE TABLE crypto_quote_requests (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    asset_id BIGINT REFERENCES crypto_assets(id),
    direction VARCHAR(20) NOT NULL
      CHECK (direction IN ('CRYPTO_TO_NGN','NGN_TO_CRYPTO')),
    input_amount NUMERIC(24,8) NOT NULL,
    quoted_amount NUMERIC(24,8) NOT NULL,
    quote_id BIGINT REFERENCES crypto_quotes(id),
    status VARCHAR(20) DEFAULT 'quoted',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO crypto_assets (symbol, name)
VALUES
('BTC', 'Bitcoin'),
('ETH', 'Ethereum'),
('USDT', 'Tether'),
('SOL', 'Solana'),
('BNB', 'BNB'),
('USDC', 'USD Coin')
ON CONFLICT (symbol) DO NOTHING;


-- Extracted from WhatsApp message 127
-- Add staff roles to existing users
ALTER TABLE users
ADD COLUMN IF NOT EXISTS role VARCHAR(30)
DEFAULT 'customer';

ALTER TABLE users
ADD CONSTRAINT users_role_check
CHECK (
  role IN (
    'customer',
    'super_admin',
    'finance_admin',
    'operations',
    'support',
    'viewer'
  )
);

-- Record administrative activities
CREATE TABLE admin_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    admin_id BIGINT NOT NULL REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    details JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admin_logs_date
ON admin_audit_logs(created_at DESC);

CREATE INDEX idx_users_role
ON users(role);


-- Extracted from WhatsApp message 128
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE payment_intents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT NOT NULL REFERENCES users(id),
    amount NUMERIC(20,2) NOT NULL CHECK (amount > 0),
    currency VARCHAR(3) NOT NULL
      CHECK (currency IN ('NGN', 'USD')),
    method VARCHAR(30) NOT NULL
      CHECK (method IN (
        'bank_transfer',
        'local_card',
        'international_card'
      )),
    provider VARCHAR(50) NOT NULL,
    provider_reference VARCHAR(150) UNIQUE,
    idempotency_key VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
      CHECK (status IN (
        'pending', 'successful', 'failed', 'expired'
      )),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, idempotency_key)
);

CREATE TABLE payment_webhook_events (
    id BIGSERIAL PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    event_id VARCHAR(150) NOT NULL,
    signature_valid BOOLEAN NOT NULL DEFAULT FALSE,
    payload JSONB NOT NULL,
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(provider, event_id)
);


-- Extracted from WhatsApp message 129
CREATE TABLE ledger_accounts (
    id BIGSERIAL PRIMARY KEY,
    account_name VARCHAR(150) NOT NULL,
    account_type VARCHAR(30) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    user_id BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference VARCHAR(150) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    currency VARCHAR(3) NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE journal_lines (
    id BIGSERIAL PRIMARY KEY,
    entry_id UUID NOT NULL
      REFERENCES journal_entries(id),
    account_id BIGINT NOT NULL
      REFERENCES ledger_accounts(id),
    debit NUMERIC(24,2) DEFAULT 0,
    credit NUMERIC(24,2) DEFAULT 0,
    CHECK (debit >= 0 AND credit >= 0),
    CHECK (
      (debit > 0 AND credit = 0)
      OR
      (credit > 0 AND debit = 0)
    )
);

CREATE INDEX idx_journal_entries_date
ON journal_entries(created_at DESC);

CREATE INDEX idx_journal_lines_entry
ON journal_lines(entry_id);


-- Extracted from WhatsApp message 130
CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    channel VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notification_preferences (
    user_id BIGINT PRIMARY KEY REFERENCES users(id),
    sms_enabled BOOLEAN DEFAULT TRUE,
    email_enabled BOOLEAN DEFAULT TRUE,
    push_enabled BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user
ON notifications(user_id, created_at DESC);


-- Extracted from WhatsApp message 131
CREATE TABLE support_tickets (
    id BIGSERIAL PRIMARY KEY,
    ticket_number VARCHAR(30) UNIQUE NOT NULL,
    user_id BIGINT NOT NULL REFERENCES users(id),
    subject VARCHAR(180) NOT NULL,
    category VARCHAR(50) NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'normal'
      CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    status VARCHAR(20) NOT NULL DEFAULT 'open'
      CHECK (status IN ('open', 'in_progress', 'waiting_customer', 'resolved', 'closed')),
    assigned_to BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE support_messages (
    id BIGSERIAL PRIMARY KEY,
    ticket_id BIGINT NOT NULL REFERENCES support_tickets(id),
    sender_id BIGINT NOT NULL REFERENCES users(id),
    message TEXT NOT NULL,
    is_internal BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_support_tickets_user
ON support_tickets(user_id, created_at DESC);

CREATE INDEX idx_support_tickets_status
ON support_tickets(status, priority);

CREATE INDEX idx_support_messages_ticket
ON support_messages(ticket_id, created_at);


-- Extracted from WhatsApp message 132
CREATE TABLE user_sessions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    session_token_hash TEXT NOT NULL UNIQUE,
    device_name VARCHAR(150),
    ip_address INET,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE security_events (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    event_type VARCHAR(80) NOT NULL,
    ip_address INET,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE transaction_risk_flags (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    transaction_reference UUID,
    risk_level VARCHAR(20) NOT NULL
      CHECK (risk_level IN ('low', 'medium', 'high')),
    reason TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'reviewed', 'cleared')),
    reviewed_by BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_security_events_user
ON security_events(user_id, created_at DESC);

CREATE INDEX idx_risk_flags_status
ON transaction_risk_flags(status, created_at DESC);

const rateLimit = require("express-rate-limit");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many login attempts. Please try again later."
  }
});

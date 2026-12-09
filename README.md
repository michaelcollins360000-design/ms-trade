# MS TRADE backend

## Setup
1. Install Node.js and PostgreSQL.
2. Create a database named `ms_trade`.
3. Run `database/schema.sql` against that database.
4. Copy `.env.example` to `.env` and set `DATABASE_URL`, a strong `JWT_SECRET` (at least 32 characters), and `FRONTEND_ORIGIN`.
5. Run `npm install`, then `npm run dev`.

The API is a starter. Registration/login, wallet listing, transaction listing, data-plan listing, and request-recording endpoints are included. No payment gateway, crypto provider, gift-card provider, or telecom delivery provider is connected. Requests are recorded as pending and must not be represented as completed transactions. Never use demo data or these starter endpoints to handle real customer funds before a security review and verified provider integrations.

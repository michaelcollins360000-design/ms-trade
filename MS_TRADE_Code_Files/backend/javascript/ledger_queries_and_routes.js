const pool = require("../config/db");

async function postJournal({
  reference,
  description,
  currency,
  lines
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (!Array.isArray(lines) || lines.length < 2) {
      throw new Error("At least two ledger lines required");
    }

    const accountIds = [...new Set(
      lines.map(line => line.accountId)
    )];

    const accounts = await client.query(
      `SELECT id, currency
       FROM ledger_accounts
       WHERE id = ANY($1::bigint[])
       AND currency = $2
       FOR UPDATE`,
      [accountIds, currency]
    );

    if (accounts.rows.length !== accountIds.length) {
      throw new Error("Invalid ledger account or currency");
    }

    const entry = await client.query(
      `INSERT INTO journal_entries
       (reference, description, currency, status)
       VALUES ($1, $2, $3, 'draft')
       RETURNING id`,
      [reference, description, currency]
    );

    const entryId = entry.rows[0].id;

    for (const line of lines) {
      const debit = String(line.debit || "0");
      const credit = String(line.credit || "0");

      await client.query(
        `INSERT INTO journal_lines
         (entry_id, account_id, debit, credit)
         VALUES ($1, $2, $3, $4)`,
        [entryId, line.accountId, debit, credit]
      );
    }

    const totals = await client.query(
      `SELECT SUM(debit) AS debits,
              SUM(credit) AS credits
       FROM journal_lines
       WHERE entry_id = $1`,
      [entryId]
    );

    const { debits, credits } = totals.rows[0];

    if (Number(debits) <= 0 || debits !== credits) {
      throw new Error("Ledger entry is not balanced");
    }

    await client.query(
      `UPDATE journal_entries
       SET status = 'posted'
       WHERE id = $1 AND status = 'draft'`,
      [entryId]
    );

    await client.query("COMMIT");

    return { success: true, entryId };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { postJournal };

CREATE TABLE reconciliation_runs (
    id BIGSERIAL PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    matched_count INTEGER DEFAULT 0,
    unmatched_count INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE reconciliation_items (
    id BIGSERIAL PRIMARY KEY,
    run_id BIGINT REFERENCES reconciliation_runs(id),
    provider_reference VARCHAR(150),
    internal_reference VARCHAR(150),
    provider_amount NUMERIC(24,2),
    internal_amount NUMERIC(24,2),
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
SELECT
  SUM(debit) AS debits,
  SUM(credit) AS credits,
  SUM(debit) = SUM(credit) AS balanced
FROM journal_lines
WHERE entry_id = $1;

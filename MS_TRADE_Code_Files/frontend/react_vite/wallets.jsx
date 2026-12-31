import { useEffect, useState } from "react";
import {
  Wallet, ArrowDownLeft, ArrowUpRight,
  RefreshCw, Eye, EyeOff, History
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Wallets() {
  const [wallets, setWallets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [showBalances, setShowBalances] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("NGN");
  const [action, setAction] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");
  const [message, setMessage] = useState("");

  async function loadWalletData() {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("ms_trade_token");

      if (!token) {
        throw new Error("Please log in to view your wallets.");
      }

      const headers = { Authorization: `Bearer ${token}` };

      const [walletResponse, transactionResponse] = await Promise.all([
        fetch(`${API_URL}/api/wallets`, { headers }),
        fetch(`${API_URL}/api/transactions`, { headers })
      ]);

      if (!walletResponse.ok || !transactionResponse.ok) {
        throw new Error("Could not load wallet information.");
      }

      const walletData = await walletResponse.json();
      const transactionData = await transactionResponse.json();

      setWallets(walletData.wallets || []);
      setTransactions(transactionData.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWalletData();
  }, []);

  const selectedWallet = wallets.find(
    wallet => wallet.currency === selectedCurrency
  );

  const selectedTransactions = transactions.filter(
    transaction => transaction.currency === selectedCurrency
  );

  async function submitDeposit(event) {
    event.preventDefault();
    setMessage("");

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setMessage("Enter a valid deposit amount.");
      return;
    }

    if (!["NGN", "USD"].includes(selectedCurrency)) {
      setMessage("Unsupported currency.");
      return;
    }

    try {
      const token = localStorage.getItem("ms_trade_token");

      const response = await fetch(`${API_URL}/api/payments/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: numericAmount,
          currency: selectedCurrency,
          method: paymentMethod
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Deposit request failed.");
      }

      setMessage(
        result.message ||
        "Deposit request created. Follow the verified payment instructions."
      );
      setAmount("");
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="wallet-page">
      <div className="wallet-page-title">
        <div>
          <span className="wallet-eyebrow">ACCOUNT BALANCES</span>
          <h2>My Wallets</h2>
          <p>Manage your NGN and USD wallets.</p>
        </div>

        <button className="refresh-button" onClick={loadWalletData}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      {error && <div className="wallet-error">{error}</div>}

      <div className="wallet-cards">
        {["NGN", "USD"].map(currency => {
          const wallet = wallets.find(w => w.currency === currency);

          return (
            <button
              key={currency}
              className={`wallet-balance-card ${
                selectedCurrency === currency ? "wallet-selected" : ""
              }`}
              onClick={() => {
                setSelectedCurrency(currency);
                setAction("");
                setMessage("");
              }}
            >
              <div className="wallet-card-top">
                <Wallet size={21} />
                <span>{currency} Wallet</span>
              </div>

              <h2>
                {showBalances
                  ? currency === "NGN"
                    ? `₦${Number(wallet?.balance || 0).toLocaleString()}`
                    : `$${Number(wallet?.balance || 0).toLocaleString()}`
                  : "••••••••"}
              </h2>

              <small>{currency === "NGN" ? "Nigerian Naira" : "US Dollar"}</small>
            </button>
          );
        })}
      </div>

      <div className="wallet-controls">
        <button
          className="visibility-button"
          onClick={() => setShowBalances(!showBalances)}
        >
          {showBalances ? <EyeOff size={17} /> : <Eye size={17} />}
          {showBalances ? "Hide balances" : "Show balances"}
        </button>
      </div>

      <div className="wallet-actions">
        <button onClick={() => {
          setAction("deposit");
          setMessage("");
        }}>
          <ArrowDownLeft size={19} />
          Deposit
        </button>

        <button onClick={() => {
          setAction("withdraw");
          setMessage("");
        }}>
          <ArrowUpRight size={19} />
          Withdraw
        </button>
      </div>

      {action === "deposit" && (
        <section className="wallet-panel">
          <h3>Deposit into {selectedCurrency} wallet</h3>

          <form onSubmit={submitDeposit} className="wallet-form">
            <label>Amount</label>
            <input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder={`Enter ${selectedCurrency} amount`}
              required
            />

            <label>Payment method</label>
            <select
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value)}
            >
              <option value="bank_transfer">Bank transfer</option>
              <option value="card">Debit or credit card</option>
            </select>

            <button className="wallet-submit">
              Create deposit request
            </button>
          </form>

          <p className="wallet-note">
            Your balance will only change after the payment provider confirms
            the payment and the backend records it.
          </p>
        </section>
      )}

      {action === "withdraw" && (
        <section className="wallet-panel">
          <h3>Withdraw from {selectedCurrency} wallet</h3>
          <p>
            Withdrawal requests are not enabled yet. Bank-account verification,
            transaction controls and provider approval must be implemented first.
          </p>
          <button className="wallet-submit" disabled>
            Withdrawals coming soon
          </button>
        </section>
      )}

      {message && <div className="wallet-message">{message}</div>}

      <section className="wallet-panel">
        <div className="wallet-history-heading">
          <div>
            <h3>Recent activity</h3>
            <p>{selectedCurrency} wallet transactions</p>
          </div>
          <History size={20} />
        </div>

        {loading ? (
          <p>Loading transactions...</p>
        ) : selectedTransactions.length === 0 ? (
          <div className="wallet-empty">
            <History size={25} />
            <strong>No transactions yet</strong>
            <p>Your wallet activity will appear here.</p>
          </div>
        ) : (
          <div className="wallet-table">
            {selectedTransactions.map(transaction => (
              <div className="wallet-transaction" key={transaction.id}>
                <div>
                  <strong>{transaction.type}</strong>
                  <small>
                    {new Date(transaction.created_at).toLocaleString()}
                  </small>
                </div>

                <div className="transaction-right">
                  <strong>
                    {transaction.currency} {Number(transaction.amount).toLocaleString()}
                  </strong>
                  <small>{transaction.status}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
import Wallets from "./pages/Wallets";

.wallet-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.wallet-page-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.wallet-page-title h2 {
  margin: 7px 0;
  font-size: 22px;
}

.wallet-page-title p,
.wallet-history-heading p {
  margin: 0;
  color: #8b9bb0;
  font-size: 12px;
}

.wallet-eyebrow {
  color: #1675e8;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.refresh-button,
.visibility-button {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #e0eaf6;
  border-radius: 8px;
  padding: 10px 13px;
  background: white;
  color: #53657d;
  font-size: 11px;
}

.wallet-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.wallet-balance-card {
  border: 1px solid #e0eaf6;
  border-radius: 14px;
  background: white;
  padding: 23px;
  text-align: left;
  color: #172b4d;
}

.wallet-balance-card:first-child {
  background: #1675e8;
  color: white;
}

.wallet-balance-card.wallet-selected {
  outline: 2px solid #7db9fa;
  outline-offset: 2px;
}

.wallet-card-top {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 12px;
}

.wallet-balance-card h2 {
  font-size: 28px;
  margin: 23px 0 8px;
}

.wallet-balance-card small {
  font-size: 11px;
  opacity: .75;
}

.wallet-controls {
  display: flex;
  justify-content: flex-end;
}

.wallet-actions {
  display: flex;
  gap: 12px;
}

.wallet-actions button {
  display: flex;
  gap: 9px;
  align-items: center;
  justify-content: center;
  border: 0;
  background: #1675e8;
  color: white;
  border-radius: 9px;
  padding: 13px 22px;
  font-size: 12px;
  font-weight: 600;
}

.wallet-panel {
  background: white;
  border: 1px solid #e9eff7;
  border-radius: 13px;
  padding: 22px;
}

.wallet-panel h3 {
  margin: 0 0 17px;
  font-size: 15px;
}

.wallet-form {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.wallet-form label {
  font-size: 12px;
  font-weight: 600;
  color: #53657d;
}

.wallet-form input,
.wallet-form select {
  height: 44px;
  border: 1px solid #dce5f0;
  border-radius: 8px;
  padding: 0 12px;
  font: inherit;
  font-size: 12px;
}

.wallet-submit {
  height: 44px;
  background: #1675e8;
  color: white;
  border: 0;
  border-radius: 8px;
  margin-top: 8px;
  font-size: 12px;
  font-weight: 700;
}

.wallet-submit:disabled {
  opacity: .55;
  cursor: not-allowed;
}

.wallet-note,
.wallet-panel > p {
  color: #8b9bb0;
  font-size: 11px;
  line-height: 1.6;
}

.wallet-history-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.wallet-history-heading h3 { margin-bottom: 6px; }

.wallet-empty {
  padding: 30px;
  text-align: center;
  color: #9baabe;
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 8px;
}

.wallet-empty strong {
  color: #53657d;
  font-size: 12px;
}

.wallet-empty p { font-size: 11px; margin: 0; }

.wallet-transaction {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  border-top: 1px solid #edf1f6;
  padding: 15px 0;
}

.wallet-transaction div {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wallet-transaction strong { font-size: 12px; }
.wallet-transaction small { font-size: 10px; color: #8b9bb0; }
.transaction-right { text-align: right; }

.wallet-message,
.wallet-error {
  background: #f0f6ff;
  color: #315d91;
  border-radius: 8px;
  padding: 13px;
  font-size: 12px;
}

.wallet-error {
  background: #fff1f0;
  color: #b42318;
}

@media (max-width: 600px) {
  .wallet-cards { grid-template-columns: 1fr; }
  .wallet-page-title { align-items: flex-start; gap: 10px; }
  .wallet-balance-card { padding: 18px; }
}

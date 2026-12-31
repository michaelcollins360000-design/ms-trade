import { useEffect, useState } from "react";
import {
  Smartphone, Gift, Bitcoin, ArrowLeftRight,
  LoaderCircle, Info
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function ServiceCard({ title, description, children, icon: Icon }) {
  return (
    <section className="service-page">
      <div className="service-page-heading">
        <div className="service-icon"><Icon size={24} /></div>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Notice({ children }) {
  return (
    <div className="service-notice">
      <Info size={17} />
      <span>{children}</span>
    </div>
  );
}

function DataAirtime() {
  const [mode, setMode] = useState("data");
  const [network, setNetwork] = useState("MTN");
  const [bundles, setBundles] = useState([]);
  const [bundleId, setBundleId] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (mode !== "data") return;

    let active = true;

    fetch(`${API_URL}/api/data/bundles?network=${network}`)
      .then(async response => {
        if (!response.ok) throw new Error("Could not load bundles");
        return response.json();
      })
      .then(data => {
        if (!active) return;
        setBundles(data.bundles || []);
        setBundleId("");
        setError("");
      })
      .catch(() => {
        if (active) {
          setBundles([]);
          setError("Bundle catalogue is currently unavailable.");
        }
      });

    return () => { active = false; };
  }, [network, mode]);

  async function submitPurchase(event) {
    event.preventDefault();
    setError("");

    if (!/^\d{10,15}$/.test(phone)) {
      setError("Enter a valid phone number.");
      return;
    }

    if (mode === "data" && !bundleId) {
      setError("Please select a data bundle.");
      return;
    }

    if (mode === "airtime" &&
        (!Number.isFinite(Number(amount)) || Number(amount) < 50)) {
      setError("Enter a valid airtime amount.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("ms_trade_token");

      const endpoint = mode === "data"
        ? "/api/data/purchase"
        : "/api/airtime/buy";

      const payload = mode === "data"
        ? { bundleId, phoneNumber: phone }
        : { network, phoneNumber: phone, amount: Number(amount) };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Request could not be submitted.");
      }

      setError(
        result.message || "Request received. Check its status before assuming it is complete."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ServiceCard
      title="Data & Airtime"
      description="Select a network and service."
      icon={Smartphone}
    >
      <div className="service-tabs">
        <button
          className={mode === "data" ? "selected" : ""}
          onClick={() => setMode("data")}
        >Buy Data</button>
        <button
          className={mode === "airtime" ? "selected" : ""}
          onClick={() => setMode("airtime")}
        >Buy Airtime</button>
      </div>

      <form className="service-form" onSubmit={submitPurchase}>
        <label>Network</label>
        <select value={network} onChange={e => setNetwork(e.target.value)}>
          {["MTN", "GLO", "AIRTEL", "T2", "VITEL"].map(n => (
            <option key={n}>{n}</option>
          ))}
        </select>

        <label>Phone number</label>
        <input
          value={phone}
          onChange={e => setPhone(e.target.value)}
          placeholder="Enter phone number"
          inputMode="numeric"
        />

        {mode === "data" ? (
          <>
            <label>Choose data bundle</label>
            <select
              value={bundleId}
              onChange={e => setBundleId(e.target.value)}
            >
              <option value="">Select a bundle</option>
              {bundles.map(bundle => (
                <option key={bundle.id} value={bundle.id}>
                  {bundle.data_size} — ₦{bundle.price} ({bundle.validity})
                </option>
              ))}
            </select>
            {bundles.length === 0 && (
              <p className="field-help">No bundles are currently available.</p>
            )}
          </>
        ) : (
          <>
            <label>Airtime amount (₦)</label>
            <input
              type="number"
              min="50"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="Enter amount"
            />
          </>
        )}

        {error && <p className="form-message">{error}</p>}

        <button className="primary-button" disabled={loading}>
          {loading ? "Submitting..." : "Submit request"}
        </button>
      </form>

      <Notice>Use sandbox testing until a VTU provider and payment flow have been approved and connected.</Notice>
    </ServiceCard>
  );
}

function GiftCards() {
  const [category, setCategory] = useState("Steam");
  const [currency, setCurrency] = useState("USD");
  const [cardType, setCardType] = useState("E-code");
  const [value, setValue] = useState("");

  return (
    <ServiceCard
      title="Gift Cards"
      description="Prepare a gift card submission."
      icon={Gift}
    >
      <form className="service-form" onSubmit={e => e.preventDefault()}>
        <label>Gift card brand</label>
        <select value={category} onChange={e => setCategory(e.target.value)}>
          {[
            "Steam", "Apple/iTunes", "Razer Gold", "Sephora",
            "Amazon", "Google Play", "Xbox", "Foot Locker",
            "AMEX", "Visa Prepaid", "eBay", "Macy's", "Nike"
          ].map(item => <option key={item}>{item}</option>)}
        </select>

        <label>Card currency</label>
        <select value={currency} onChange={e => setCurrency(e.target.value)}>
          <option>USD</option>
          <option>GBP</option>
          <option>EUR</option>
          <option>CAD</option>
        </select>

        <label>Card type</label>
        <select value={cardType} onChange={e => setCardType(e.target.value)}>
          <option>E-code</option>
          <option>Physical</option>
        </select>

        <label>Card value</label>
        <input
          type="number"
          min="1"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Enter card value"
        />

        <div className="service-notice">
          The payout estimate will appear after the server retrieves the current approved rate.
        </div>

        <button className="primary-button" disabled>
          Rate service integration required
        </button>
      </form>
    </ServiceCard>
  );
}

function Crypto() {
  return (
    <ServiceCard
      title="Crypto"
      description="Supported asset information and quote interface."
      icon={Bitcoin}
    >
      <div className="asset-list">
        {["BTC", "ETH", "USDT", "SOL", "BNB", "USDC"].map(asset => (
          <div className="asset-row" key={asset}>
            <strong>{asset}</strong>
            <span>Rate unavailable until a verified provider is connected</span>
          </div>
        ))}
      </div>
      <Notice>Quote-only demonstration. No crypto deposits, withdrawals or trading are enabled.</Notice>
    </ServiceCard>
  );
}

function DollarExchange() {
  const [from, setFrom] = useState("NGN");
  const [amount, setAmount] = useState("");

  return (
    <ServiceCard
      title="Dollar Exchange"
      description="NGN and USD exchange quote interface."
      icon={ArrowLeftRight}
    >
      <form className="service-form" onSubmit={e => e.preventDefault()}>
        <label>From currency</label>
        <select value={from} onChange={e => setFrom(e.target.value)}>
          <option value="NGN">NGN — Nigerian Naira</option>
          <option value="USD">USD — US Dollar</option>
        </select>

        <label>Amount</label>
        <input
          type="number"
          min="1"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder="Enter amount"
        />

        <label>To currency</label>
        <input
          readOnly
          value={from === "NGN" ? "USD" : "NGN"}
        />

        <Notice>Exchange rates are not yet connected. No exchange can be executed from this screen.</Notice>
        <button className="primary-button" disabled>
          Exchange provider integration required
        </button>
      </form>
    </ServiceCard>
  );
}

export default function ServicePages({ active }) {
  if (active === "Data & Airtime") return <DataAirtime />;
  if (active === "Gift Cards") return <GiftCards />;
  if (active === "Crypto") return <Crypto />;
  if (active === "Dollar Exchange") return <DollarExchange />;
  return null;
}
import ServicePages from "./pages/ServicePages";
<section className="content">
  <ServicePages active={active} />
  {active === "My Wallets" && (
    <div className="page-placeholder">
      <h2>My Wallets</h2>
      <p>Wallet balance API integration is the next task.</p>
    </div>
  )}
  {active === "Transactions" && (
    <div className="page-placeholder">
      <h2>Transactions</h2>
      <p>Your transaction history will appear here.</p>
    </div>
  )}
  {active === "Support" && (
    <div className="page-placeholder">
      <h2>Customer Support</h2>
      <p>Your support tickets will appear here.</p>
    </div>
  )}
</section>
onClick={() => setActive(name)}

.service-page {
  background: white;
  border: 1px solid #e9eff7;
  border-radius: 15px;
  padding: 25px;
  max-width: 760px;
}

.service-page-heading {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-bottom: 25px;
}

.service-page-heading h2 {
  margin: 0 0 5px;
  font-size: 19px;
}

.service-page-heading p {
  margin: 0;
  font-size: 12px;
  color: #8b9bb0;
}

.service-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.service-tabs button {
  border: 1px solid #e0eaf6;
  background: white;
  padding: 11px 17px;
  border-radius: 8px;
  color: #718198;
  font-size: 12px;
}

.service-tabs button.selected {
  background: #eaf3ff;
  color: #1675e8;
  border-color: #b7d7ff;
  font-weight: 700;
}

.service-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.service-form label {
  color: #53657d;
  font-size: 12px;
  font-weight: 600;
  margin-top: 9px;
}

.service-form input,
.service-form select {
  width: 100%;
  min-height: 45px;
  padding: 0 12px;
  border: 1px solid #dce5f0;
  background: white;
  border-radius: 8px;
  outline: none;
  color: #172b4d;
  font: inherit;
  font-size: 13px;
}

.service-form input:focus,
.service-form select:focus {
  border-color: #1675e8;
}

.primary-button {
  background: #1675e8;
  color: white;
  border: 0;
  border-radius: 8px;
  min-height: 46px;
  margin-top: 15px;
  font-size: 13px;
  font-weight: 700;
}

.primary-button:disabled {
  background: #aabbd0;
  cursor: not-allowed;
}

.service-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px;
  background: #f0f6ff;
  color: #536f91;
  border-radius: 9px;
  font-size: 11px;
  line-height: 1.6;
  margin-top: 17px;
}

.form-message {
  color: #b42318;
  font-size: 12px;
}

.field-help {
  font-size: 11px;
  color: #8b9bb0;
}

.asset-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.asset-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: #f7faff;
  border: 1px solid #e9eff7;
  border-radius: 9px;
}

.asset-row strong {
  color: #1675e8;
  font-size: 13px;
}

.asset-row span {
  color: #8b9bb0;
  font-size: 10px;
  text-align: right;
}

@media (max-width: 500px) {
  .service-page { padding: 17px; }
  .asset-row { align-items: flex-start; flex-direction: column; }
  .asset-row span { text-align: left; }
}
VITE_API_URL=http://localhost:5000
VITE_API_URL=http://localhost:5000

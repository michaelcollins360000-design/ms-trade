import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, ArrowLeftRight, Wallet,
  Gift, Smartphone, UserCog, FileText, ShieldCheck
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const sections = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Customers", icon: Users },
  { name: "Transactions", icon: ArrowLeftRight },
  { name: "Wallets", icon: Wallet },
  { name: "Gift Card Rates", icon: Gift },
  { name: "Data Prices", icon: Smartphone },
  { name: "Staff", icon: UserCog },
  { name: "Reports", icon: FileText },
  { name: "Audit Logs", icon: ShieldCheck }
];

export default function AdminDashboard() {
  const [active, setActive] = useState("Overview");
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOverview() {
      try {
        const token = localStorage.getItem("ms_trade_token");

        const response = await fetch(`${API}/api/admin/overview`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Unable to load admin overview.");
        }

        setOverview(await response.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadOverview();
  }, []);

  const metrics = [
    ["Total Customers", overview?.totalUsers ?? "—"],
    ["NGN Wallet Total", overview?.totalNGN ?? "—"],
    ["USD Wallet Total", overview?.totalUSD ?? "—"],
    ["Pending Reviews", overview?.pendingReviews ?? "—"]
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>MS TRADE</h2>
        <p>ADMIN PANEL</p>

        {sections.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={active === name ? "admin-active" : ""}
            onClick={() => setActive(name)}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>{active}</h1>
            <p>MS TRADE management workspace</p>
          </div>
          <span className="admin-status">Staff area</span>
        </header>

        {active === "Overview" ? (
          <>
            {loading && <p>Loading dashboard...</p>}
            {error && <p className="admin-error">{error}</p>}

            <div className="admin-metrics">
              {metrics.map(([label, value]) => (
                <div className="admin-card" key={label}>
                  <p>{label}</p>
                  <h2>{value}</h2>
                </div>
              ))}
            </div>

            <section className="admin-panel">
              <h2>System activity</h2>
              <p>
                Transaction monitoring, customer reviews and service
                performance will appear here when their APIs are connected.
              </p>
            </section>
          </>
        ) : (
          <section className="admin-panel">
            <h2>{active}</h2>
            <p>
              This section is prepared for development. Its backend
              endpoint and permission checks are not connected yet.
            </p>
            <span className="admin-coming">Not connected</span>
          </section>
        )}
      </main>
    </div>
  );
}

.admin-layout {
  display: flex;
  min-height: 100vh;
  background: #f4f8ff;
  color: #172b4d;
}

.admin-sidebar {
  width: 245px;
  background: #102c54;
  color: white;
  padding: 25px 16px;
  flex-shrink: 0;
}

.admin-sidebar h2 {
  margin: 0;
  font-size: 23px;
}

.admin-sidebar p {
  color: #a9c5e9;
  font-size: 11px;
  letter-spacing: 2px;
  margin-bottom: 30px;
}

.admin-sidebar button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px;
  margin: 5px 0;
  color: #dce9fa;
  background: transparent;
  border: 0;
  border-radius: 9px;
  text-align: left;
  cursor: pointer;
}

.admin-sidebar button.admin-active,
.admin-sidebar button:hover {
  background: #24558d;
  color: white;
}

.admin-main {
  flex: 1;
  min-width: 0;
  padding: 30px;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.admin-header h1 {
  margin: 0;
}

.admin-header p {
  color: #71829a;
}

.admin-status,
.admin-coming {
  background: #e2edff;
  color: #24558d;
  padding: 8px 13px;
  border-radius: 20px;
  font-size: 12px;
}

.admin-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.admin-card,
.admin-panel {
  background: white;
  border: 1px solid #e4ebf5;
  border-radius: 14px;
  padding: 22px;
  box-shadow: 0 3px 12px #17365d0a;
}

.admin-card p {
  color: #71829a;
  font-size: 14px;
}

.admin-card h2 {
  font-size: 25px;
}

.admin-panel {
  margin-top: 24px;
}

.admin-error {
  color: #b42318;
}

@media (max-width: 850px) {
  .admin-layout {
    flex-direction: column;
  }

  .admin-sidebar {
    width: auto;
  }

  .admin-sidebar button {
    display: inline-flex;
    width: auto;
  }

  .admin-main {
    padding: 18px;
  }

  .admin-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

import AdminDashboard from "./pages/AdminDashboard";

{page === "Admin" && <AdminDashboard />}

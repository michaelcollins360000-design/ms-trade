"use client";

import { useEffect, useState } from "react";

type Transaction = {
  reference: string;
  transaction_type: string;
  currency: string;
  amount: string;
  status: string;
  created_at: string;
};

export default function TransactionsPage() {
  const [transactions, setTransactions] =
    useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTransactions() {
      try {
        const token = localStorage.getItem("ms_trade_token");

        if (!token) {
          setError("Please log in to view transactions.");
          return;
        }

        const response = await fetch(
          "/api/transactions",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load history.");
        }

        setTransactions(data.transactions || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadTransactions();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 md:p-12">
      <div className="max-w-5xl mx-auto">

        <h1 className="text-2xl font-bold">
          MS <span className="text-blue-400">TRADE</span>
        </h1>

        <h2 className="text-3xl font-bold mt-10">
          Transaction History
        </h2>

        <p className="text-slate-400 mt-2">
          Track your exchange requests and account activities.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-800 overflow-hidden">

          {loading ? (
            <p className="p-8 text-center text-slate-400">
              Loading transactions...
            </p>
          ) : error ? (
            <p className="p-8 text-center text-red-400">
              {error}
            </p>
          ) : transactions.length === 0 ? (
            <p className="p-8 text-center text-slate-400">
              No transactions available yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-900 text-slate-400">
                  <tr>
                    <th className="p-4">Reference</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map(item => (
                    <tr
                      key={item.reference}
                      className="border-t border-slate-800"
                    >
                      <td className="p-4 text-sm">
                        {item.reference}
                      </td>
                      <td className="p-4">
                        {item.transaction_type}
                      </td>
                      <td className="p-4">
                        {item.currency} {item.amount}
                      </td>
                      <td className="p-4">
                        <span className="rounded-full bg-blue-950 px-3 py-1 text-blue-300 text-xs">
                          {item.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-slate-400">
                        {new Date(item.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}

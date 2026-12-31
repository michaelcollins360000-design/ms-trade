"use client";

import { useState } from "react";

const services = [
  { id: "crypto", name: "Crypto Exchange", icon: "₿" },
  { id: "gift_card", name: "Gift Cards", icon: "🎁" },
  { id: "usd_to_ngn", name: "USD to NGN", icon: "💵" },
  { id: "ngn_to_usd", name: "NGN to USD", icon: "💱" },
];

export default function ExchangePage() {
  const [service, setService] = useState("crypto");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [message, setMessage] = useState("");

  async function submitOrder() {
    setMessage("");

    const token = localStorage.getItem("ms_trade_token");

    if (!token) {
      setMessage("Please log in first.");
      return;
    }

    const selected = services.find(s => s.id === service)!;

    const sourceCurrency =
      service === "usd_to_ngn" ? "USD" :
      service === "ngn_to_usd" ? "NGN" : currency;

    const targetCurrency =
      service === "usd_to_ngn" ? "NGN" :
      service === "ngn_to_usd" ? "USD" : "NGN";

    try {
      const response = await fetch(
        "/api/exchange/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            serviceType: selected.id,
            sourceCurrency,
            targetCurrency,
            sourceAmount: Number(amount),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request failed");
      }

      setMessage(
        `Request submitted! Reference: ${data.order.reference}`
      );

      setAmount("");

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit request."
      );
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 md:p-12">
      <div className="max-w-3xl mx-auto">

        <h1 className="text-3xl font-bold">
          MS <span className="text-blue-400">TRADE</span>
        </h1>

        <h2 className="text-3xl font-bold mt-10">
          Exchange Services
        </h2>

        <p className="text-slate-400 mt-2">
          Select a service to submit an exchange request.
        </p>

        <div className="grid grid-cols-2 gap-4 mt-8">
          {services.map(item => (
            <button
              key={item.id}
              onClick={() => setService(item.id)}
              className={`p-5 rounded-xl border text-left ${
                service === item.id
                  ? "border-blue-500 bg-blue-950"
                  : "border-slate-800 bg-slate-900"
              }`}
            >
              <span className="text-3xl">{item.icon}</span>
              <h3 className="font-bold mt-3">
                {item.name}
              </h3>
            </button>
          ))}
        </div>

        {(service === "crypto" || service === "gift_card") && (
          <div className="mt-6">
            <label className="block mb-2">
              Source currency
            </label>
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value)}
              className="w-full rounded-xl bg-slate-900 p-4"
            >
              <option value="USD">USD</option>
              <option value="NGN">NGN</option>
            </select>
          </div>
        )}

        <div className="mt-6">
          <label className="block mb-2">
            Amount
          </label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="Enter amount"
            className="w-full rounded-xl bg-slate-900 p-4"
          />
        </div>

        <button
          onClick={submitOrder}
          disabled={!amount || Number(amount) <= 0}
          className="w-full mt-8 rounded-xl bg-blue-600 p-4 font-bold disabled:opacity-50"
        >
          Submit Exchange Request
        </button>

        {message && (
          <p className="mt-5 rounded-xl bg-slate-900 p-4 text-sm">
            {message}
          </p>
        )}

        <p className="text-xs text-slate-500 mt-6">
          Requests are subject to review. No payment or exchange
          is executed by this demonstration interface.
        </p>
      </div>
    </main>
  );
}

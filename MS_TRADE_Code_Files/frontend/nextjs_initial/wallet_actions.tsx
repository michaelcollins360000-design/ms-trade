"use client";

import { useState } from "react";

export default function WalletActions() {
  const [type, setType] = useState("deposit");
  const [currency, setCurrency] = useState("NGN");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  function submitRequest() {
    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setMessage("Enter a valid amount.");
      return;
    }

    setMessage(
      "Demo request prepared. Payment processing is not enabled."
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-xl mx-auto">

        <h1 className="text-2xl font-bold">
          MS <span className="text-blue-400">TRADE</span>
        </h1>

        <h2 className="text-3xl font-bold mt-10">
          Wallet Operations
        </h2>

        <p className="text-slate-400 mt-2">
          Manage your deposit and withdrawal requests.
        </p>

        <div className="grid grid-cols-2 gap-4 mt-8">
          <button
            onClick={() => setType("deposit")}
            className={`p-5 rounded-xl ${
              type === "deposit"
                ? "bg-blue-600"
                : "bg-slate-900"
            }`}
          >
            <span className="text-2xl">↓</span>
            <p className="font-bold mt-2">Deposit</p>
          </button>

          <button
            onClick={() => setType("withdrawal")}
            className={`p-5 rounded-xl ${
              type === "withdrawal"
                ? "bg-blue-600"
                : "bg-slate-900"
            }`}
          >
            <span className="text-2xl">↑</span>
            <p className="font-bold mt-2">Withdrawal</p>
          </button>
        </div>

        <div className="mt-8">
          <label className="block mb-2">
            Currency
          </label>

          <select
            value={currency}
            onChange={e => setCurrency(e.target.value)}
            className="w-full bg-slate-900 p-4 rounded-xl"
          >
            <option value="NGN">NGN — Nigerian Naira</option>
            <option value="USD">USD — US Dollar</option>
          </select>
        </div>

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
            className="w-full bg-slate-900 p-4 rounded-xl"
          />
        </div>

        <button
          onClick={submitRequest}
          className="w-full bg-blue-600 p-4 rounded-xl mt-8 font-bold"
        >
          Prepare Request
        </button>

        {message && (
          <p className="mt-5 bg-slate-900 p-4 rounded-xl text-sm">
            {message}
          </p>
        )}

        <p className="text-xs text-slate-500 mt-6">
          Demonstration only. No funds are deposited,
          transferred or withdrawn.
        </p>

      </div>
    </main>
  );
}

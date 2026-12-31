"use client";

import { useEffect, useState } from "react";

type Notification = {
  id: string;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
};

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const token = localStorage.getItem("ms_trade_token");

        if (!token) {
          setError("Please log in first.");
          return;
        }

        const response = await fetch("/api/notifications", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setItems(data.notifications);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Loading failed"
        );
      }
    }

    load();
  }, []);

  async function markRead(id: string) {
    const token = localStorage.getItem("ms_trade_token");

    if (!token) return;

    const response = await fetch(
      `/api/notifications/${id}/read`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.ok) {
      setItems(current =>
        current.map(item =>
          item.id === id ? { ...item, is_read: true } : item
        )
      );
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 md:p-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold">
          MS <span className="text-blue-400">TRADE</span>
        </h1>

        <h2 className="text-3xl font-bold mt-10">
          Notifications
        </h2>

        {error && (
          <p className="mt-6 text-red-400">{error}</p>
        )}

        <div className="mt-8 space-y-4">
          {items.map(item => (
            <div
              key={item.id}
              className={`rounded-xl border p-5 ${
                item.is_read
                  ? "border-slate-800 bg-slate-900"
                  : "border-blue-500 bg-blue-950"
              }`}
            >
              <div className="flex justify-between gap-3">
                <h3 className="font-bold">{item.title}</h3>

                {!item.is_read && (
                  <span className="text-xs text-blue-300">
                    NEW
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-300 mt-2">
                {item.message}
              </p>

              <div className="flex justify-between mt-4">
                <span className="text-xs text-slate-400">
                  {new Date(item.created_at).toLocaleString()}
                </span>

                {!item.is_read && (
                  <button
                    onClick={() => markRead(item.id)}
                    className="text-sm text-blue-400"
                  >
                    Mark as read
                  </button>
                )}
              </div>
            </div>
          ))}

          {!error && items.length === 0 && (
            <p className="text-center text-slate-400 p-10">
              No notifications yet.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

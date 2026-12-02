"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, CheckCircle2, Truck, Package, AlertTriangle } from "lucide-react";
import {
  ORDER_STATUS_META,
  ORDER_STATUS_STEPS,
  formatINR,
  normalizeOrderStatus,
} from "@/lib/format";
import { useStore } from "@/components/StoreProvider";

interface TrackedOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  state: string;
  pinCode: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    packSize: string;
    quantity: number;
    totalPrice: number;
  }[];
}

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") || "";
  const { user } = useStore();

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const performLookup = async (ordNo: string, cont: string) => {
    if (!ordNo.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ orderNumber: ordNo.trim() });
      if (cont.trim()) qs.set("contact", cont.trim());
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Network error looking up order.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialOrder || !user) return;
    const qs = new URLSearchParams({ orderNumber: initialOrder.trim() });
    fetch(`/api/orders/track?${qs.toString()}`)
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) {
          setOrder(null);
          setError(d.error || "Order not found.");
        } else {
          setError(null);
          setOrder(d.order);
        }
      })
      .catch(() => setError("Network error looking up order."));
  }, [initialOrder, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNumber, contact);
  };

  const activeIndex = order
    ? ORDER_STATUS_STEPS.indexOf(
        normalizeOrderStatus(order.orderStatus) as (typeof ORDER_STATUS_STEPS)[number]
      )
    : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
          Dispatch & Shipment Status
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Track Your Order</h1>
        <p className="text-sm text-zinc-400">
          Enter your Kaushal Lubricants Order Number (e.g. demo order{" "}
          <code className="text-[#FF6B1A]">KL-DEMO-1001</code> with email{" "}
          <code className="text-zinc-300">customer@kaushal-demo.local</code>).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <input
          type="text"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
          placeholder="Order # (e.g. KL-DEMO-1001)"
          className="rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm font-mono uppercase text-white focus:border-[#FF6B1A] focus:outline-none"
        />
        <input
          type="text"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder={user ? "Email/Phone (optional if signed in)" : "Order Email or Mobile *"}
          required={!user}
          className="rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] px-5 py-2.5 text-sm font-extrabold text-black hover:bg-[#FF7F38] cursor-pointer"
        >
          <Search className="h-4 w-4" />
          {loading ? "Checking..." : "Track Status"}
        </button>
      </form>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-red-500/40 bg-red-950/60 p-4 text-sm text-red-200">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {order && (
        <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
            <div>
              <span className="text-xs text-zinc-500">Order Reference</span>
              <h2 className="text-2xl font-extrabold font-mono text-[#FF6B1A]">
                {order.orderNumber}
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Destination: {order.state} - {order.pinCode} | Total: {formatINR(order.totalAmount)}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`inline-block rounded-lg border px-3 py-1 text-xs font-bold ${
                  ORDER_STATUS_META[order.orderStatus]?.colorClass || ""
                }`}
              >
                {ORDER_STATUS_META[order.orderStatus]?.label || order.orderStatus}
              </span>
              {order.trackingNumber && (
                <p className="mt-2 text-xs font-mono text-zinc-300">
                  AWB / LR #: {order.trackingNumber}
                </p>
              )}
            </div>
          </div>

          {order.orderStatus === "CANCELLED" ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              {ORDER_STATUS_STEPS.map((step, idx) => {
                const completed = activeIndex >= idx;
                const meta = ORDER_STATUS_META[step];
                return (
                  <div
                    key={step}
                    className={`rounded-xl border p-3.5 space-y-1.5 ${
                      completed
                        ? "border-[#FF6B1A]/60 bg-[#FF6B1A]/10"
                        : "border-zinc-800 bg-[#09090B] opacity-55"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {completed ? (
                        <CheckCircle2 className="h-4 w-4 text-[#FF6B1A]" />
                      ) : step === "DISPATCHED" ? (
                        <Truck className="h-4 w-4 text-zinc-500" />
                      ) : (
                        <Package className="h-4 w-4 text-zinc-500" />
                      )}
                      <span className="text-xs font-bold text-white">{meta.label}</span>
                    </div>
                    <p className="text-[11px] text-zinc-400">{meta.description}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2 border-t border-zinc-800 pt-5">
            <h3 className="text-sm font-bold text-white">Items in Shipment</h3>
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm text-zinc-300">
                <span>
                  {item.productName} ({item.packSize}) × {item.quantity}
                </span>
                <span className="font-bold text-white">{formatINR(item.totalPrice)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-12">Loading...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}


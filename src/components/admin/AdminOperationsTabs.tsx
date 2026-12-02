"use client";

import React, { useState } from "react";
import { Download, RefreshCw, Plus, Trash2 } from "lucide-react";
import { ORDER_STATUS_META, PAYMENT_STATUS_META, formatINR, normalizeOrderStatus, safeJsonParse } from "@/lib/format";
import { useStore } from "@/components/StoreProvider";

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  state: string;
  pinCode: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber: string | null;
  notes: string | null;
  razorpayPaymentId: string | null;
  createdAt: string;
  items: { id: string; productName: string; quantity: number; totalPrice: number }[];
}

export function AdminOrdersTab({
  orders,
  onReload,
}: {
  orders: AdminOrder[];
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const updateOrder = async (
    id: string,
    payload: {
      orderStatus?: string;
      paymentStatus?: string;
      trackingNumber?: string;
      processRefund?: boolean;
    }
  ) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Order update failed.", "error");
      } else {
        showToast("Order updated successfully.", "success");
        await onReload();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders =
    statusFilter === "ALL"
      ? orders
      : orders.filter((o) => normalizeOrderStatus(o.orderStatus) === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white">Order Management &amp; History</h2>
          <p className="text-xs text-zinc-400">
            Review customer orders, confirm Pending requests, update fulfillment status, and manage
            dispatch tracking.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-zinc-800 bg-[#13151B] px-3.5 py-2 text-xs font-bold text-white"
        >
          <option value="ALL">All Orders ({orders.length})</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PROCESSING">Processing</option>
          <option value="DISPATCHED">Dispatched</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredOrders.map((ord) => {
          const normalizedStatus = normalizeOrderStatus(ord.orderStatus);
          const ship = safeJsonParse<Record<string, string>>(ord.shippingAddress, {});
          return (
            <div
              key={ord.id}
              className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-base font-extrabold text-[#FF6B1A]">
                      {ord.orderNumber}
                    </span>
                    <span className="text-xs text-zinc-500">
                      • {new Date(ord.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 mt-1">
                    <strong>{ord.customerName}</strong> • {ord.customerPhone} • {ord.customerEmail}
                  </p>
                  <p className="text-xs text-zinc-400">
                    Delivery: {ship.line1 || ""} {ship.line2 ? `, ${ship.line2}` : ""},{" "}
                    {ship.city || ""}, {ord.state} - {ord.pinCode}
                  </p>
                  {ord.notes && (
                    <p className="text-xs text-amber-300 mt-1">Notes: {ord.notes}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-extrabold text-white text-base mr-2">
                    {formatINR(ord.totalAmount)}
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 font-bold ${
                      ORDER_STATUS_META[normalizedStatus]?.colorClass || ""
                    }`}
                  >
                    {ORDER_STATUS_META[normalizedStatus]?.label || normalizedStatus}
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 font-bold ${
                      PAYMENT_STATUS_META[ord.paymentStatus]?.colorClass || ""
                    }`}
                  >
                    {ord.paymentMethod === "ORDER_REQUEST" ? "Order Request" : ord.paymentMethod}:{" "}
                    {ord.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="text-xs text-zinc-300 space-y-1">
                {ord.items.map((it) => (
                  <div key={it.id} className="flex justify-between">
                    <span>
                      {it.productName} × {it.quantity}
                    </span>
                    <span>{formatINR(it.totalPrice)}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-800/80 text-xs">
                <select
                  value={normalizedStatus}
                  disabled={updatingId === ord.id}
                  onChange={(e) => updateOrder(ord.id, { orderStatus: e.target.value })}
                  className="rounded-lg border border-zinc-700 bg-[#09090B] px-3 py-1.5 text-white"
                >
                  <option value="PENDING">Status: Pending</option>
                  <option value="CONFIRMED">Status: Confirmed</option>
                  <option value="PROCESSING">Status: Processing</option>
                  <option value="DISPATCHED">Status: Dispatched</option>
                  <option value="DELIVERED">Status: Delivered</option>
                  <option value="CANCELLED">Status: Cancelled (Restore Stock)</option>
                </select>

                <select
                  value={ord.paymentStatus}
                  disabled={updatingId === ord.id}
                  onChange={(e) => updateOrder(ord.id, { paymentStatus: e.target.value })}
                  className="rounded-lg border border-zinc-700 bg-[#09090B] px-3 py-1.5 text-white"
                >
                  <option value="PENDING">Payment: PENDING</option>
                  <option value="PAID">Payment: PAID</option>
                  <option value="FAILED">Payment: FAILED</option>
                  <option value="REFUNDED">Payment: REFUNDED</option>
                </select>

                <input
                  type="text"
                  defaultValue={ord.trackingNumber || ""}
                  placeholder="Tracking / LR #"
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (val !== (ord.trackingNumber || "")) {
                      updateOrder(ord.id, { trackingNumber: val || undefined });
                    }
                  }}
                  className="rounded-lg border border-zinc-700 bg-[#09090B] px-3 py-1.5 font-mono text-white"
                />

                {ord.paymentStatus === "PAID" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateOrder(ord.id, { processRefund: true, orderStatus: "CANCELLED" })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 font-bold text-red-300 hover:bg-red-500/20 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refund &amp; Cancel
                  </button>
                )}

                <a
                  href={`/api/orders/${ord.id}/invoice`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto text-[#FF6B1A] font-bold hover:underline"
                >
                  Print Slip →
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminCouponsTab({
  coupons,
  onReload,
}: {
  coupons: {
    id: string;
    code: string;
    description: string;
    discountType: string;
    discountValue: number;
    minOrderAmount: number;
    maxDiscount: number | null;
    isActive: boolean;
    usageCount: number;
  }[];
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FLAT">("PERCENT");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("2000");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        description,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Failed to create coupon", "error");
    } else {
      showToast("Coupon created!", "success");
      setCode("");
      setDescription("");
      await onReload();
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-extrabold text-white">Coupons & Discounts</h2>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs"
      >
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="CODE (e.g. GIDC15)"
          className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 font-mono text-white"
        />
        <input
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="sm:col-span-2 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
        />
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as "PERCENT" | "FLAT")}
          className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
        >
          <option value="PERCENT">Percent (%)</option>
          <option value="FLAT">Flat (₹)</option>
        </select>
        <div className="flex gap-2">
          <input
            type="number"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="Val"
            className="w-20 rounded-lg border border-zinc-800 bg-[#09090B] px-2 py-2 text-white"
          />
          <input
            type="number"
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            placeholder="Min ₹"
            className="w-24 rounded-lg border border-zinc-800 bg-[#09090B] px-2 py-2 text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-[#FF6B1A] px-3 py-2 font-extrabold text-black cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-[#13151B] p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-extrabold text-[#FF6B1A]">{c.code}</span>
                <span className="text-xs text-zinc-400">
                  ({c.discountType === "PERCENT" ? `${c.discountValue}%` : `₹${c.discountValue}`}{" "}
                  off, min ₹{c.minOrderAmount})
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">{c.description}</p>
              <p className="text-[11px] text-zinc-500 mt-1">Used {c.usageCount} time(s)</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/admin/coupons", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
                  });
                  await onReload();
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  c.isActive
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {c.isActive ? "Active" : "Paused"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/coupons?id=${encodeURIComponent(c.id)}`, {
                    method: "DELETE",
                  });
                  await onReload();
                }}
                className="p-1.5 text-zinc-400 hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminReportsTab() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [report, setReport] = useState<{
    summary: {
      totalOrders: number;
      cancelledOrders: number;
      grossSales: number;
      paidRevenue: number;
      totalDiscount: number;
      totalShipping: number;
    };
  } | null>(null);

  const loadReport = async () => {
    const qs = new URLSearchParams();
    if (from) qs.set("from", from);
    if (to) qs.set("to", to);
    const res = await fetch(`/api/admin/reports?${qs.toString()}`);
    if (res.ok) setReport(await res.json());
  };

  const csvUrl = `/api/admin/reports?format=csv${from ? `&from=${from}` : ""}${to ? `&to=${to}` : ""}`;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-extrabold text-white">Sales Reports & Export</h2>

      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-zinc-800 bg-[#13151B] p-5 text-xs">
        <div>
          <label className="block text-zinc-400 mb-1">From Date</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
          />
        </div>
        <div>
          <label className="block text-zinc-400 mb-1">To Date</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
          />
        </div>
        <button
          type="button"
          onClick={loadReport}
          className="rounded-lg bg-[#FF6B1A] px-4 py-2 font-extrabold text-black cursor-pointer"
        >
          Generate Summary
        </button>
        <a
          href={csvUrl}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#09090B] px-4 py-2 font-bold text-white hover:border-[#FF6B1A]"
        >
          <Download className="h-4 w-4 text-[#FF6B1A]" />
          Export CSV
        </a>
      </div>

      {report && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Total Orders", val: String(report.summary.totalOrders) },
            { label: "Cancelled", val: String(report.summary.cancelledOrders) },
            { label: "Gross Sales", val: formatINR(report.summary.grossSales) },
            { label: "Paid Revenue", val: formatINR(report.summary.paidRevenue) },
            { label: "Discounts", val: formatINR(report.summary.totalDiscount) },
            { label: "Shipping", val: formatINR(report.summary.totalShipping) },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-zinc-800 bg-[#13151B] p-4"
            >
              <span className="text-xs text-zinc-400 block">{card.label}</span>
              <span className="mt-1 text-lg font-extrabold text-white block">{card.val}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


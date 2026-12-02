"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, PackageSearch, ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import {
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
  formatINR,
  safeJsonParse,
} from "@/lib/format";

interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  state: string;
  pinCode: string;
  totalAmount: number;
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber: string | null;
  notes: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    productSku: string;
    packSize: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
}

export default function OrderHistoryPage() {
  const router = useRouter();
  const { user, authLoading } = useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/account/orders");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/account/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-64 rounded-2xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-[#FF6B1A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Account
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold text-white">My Orders &amp; Status</h1>
        <p className="mt-1 text-sm text-zinc-400">
          View your orders, inspect delivery details, track live status, and print order slips.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-12 text-center space-y-4">
          <p className="text-white font-bold">You have not placed any orders yet.</p>
          <Link
            href="/shop"
            className="inline-block rounded-xl bg-[#FF6B1A] px-6 py-3 text-sm font-extrabold text-black"
          >
            Browse Lubricants
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const statusMeta = ORDER_STATUS_META[order.orderStatus] ?? {
              label: order.orderStatus,
              colorClass: "bg-zinc-800 text-zinc-300 border-zinc-700",
              description: "",
            };
            const payMeta = PAYMENT_STATUS_META[order.paymentStatus] ?? {
              label: order.paymentStatus,
              colorClass: "bg-zinc-800 text-zinc-300 border-zinc-700",
            };
            const isOpen = expandedId === order.id;
            const shipAddr = safeJsonParse<Record<string, string>>(order.shippingAddress, {});

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-800 bg-[#13151B] overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-[#0D0E12] px-5 py-4 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <span className="text-zinc-500 block text-[11px]">Order ID</span>
                      <span className="font-mono font-bold text-[#FF6B1A]">
                        {order.orderNumber}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[11px]">Date Placed</span>
                      <span className="text-white font-medium">
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[11px]">Total</span>
                      <span className="font-extrabold text-white">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2.5 py-1 text-xs font-bold ${statusMeta.colorClass}`}
                    >
                      {statusMeta.label}
                    </span>
                    <span
                      className={`rounded-md border px-2.5 py-1 text-xs font-bold ${payMeta.colorClass}`}
                    >
                      {order.paymentMethod === "ORDER_REQUEST"
                        ? "Order Request"
                        : order.paymentMethod}{" "}
                      • {payMeta.label}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div className="divide-y divide-zinc-800/70">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-white">{item.productName}</p>
                          <p className="text-xs text-zinc-400">
                            SKU: {item.productSku} | {item.packSize} | Qty: {item.quantity}
                          </p>
                        </div>
                        <span className="font-bold text-white">
                          {formatINR(item.totalPrice)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {isOpen && (
                    <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <p className="font-bold text-zinc-400 uppercase tracking-wider">
                          Delivery Details
                        </p>
                        <p className="text-white font-semibold">
                          {shipAddr.fullName || order.customerName} ({shipAddr.phone || order.customerPhone})
                        </p>
                        <p className="text-zinc-400">
                          {shipAddr.line1} {shipAddr.line2 ? `, ${shipAddr.line2}` : ""}
                        </p>
                        <p className="text-zinc-400">
                          {shipAddr.city}, {shipAddr.state || order.state} -{" "}
                          {shipAddr.pinCode || order.pinCode}
                        </p>
                        {order.notes && (
                          <p className="text-zinc-300 pt-1">
                            <strong>Notes:</strong> {order.notes}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <p className="font-bold text-zinc-400 uppercase tracking-wider">
                          Order Breakdown
                        </p>
                        <div className="flex justify-between text-zinc-300">
                          <span>Subtotal</span>
                          <span>{formatINR(order.subtotal)}</span>
                        </div>
                        {order.discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-400">
                            <span>Discount</span>
                            <span>-{formatINR(order.discountAmount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-zinc-300">
                          <span>Shipping</span>
                          <span>{formatINR(order.shippingCharge)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-white border-t border-zinc-800 pt-1">
                          <span>Total</span>
                          <span>{formatINR(order.totalAmount)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800/80">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : order.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-zinc-300 hover:text-[#FF6B1A] cursor-pointer"
                    >
                      {isOpen ? (
                        <>
                          <ChevronUp className="h-4 w-4" /> Hide Order Details
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" /> View Order Details
                        </>
                      )}
                    </button>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white hover:border-[#FF6B1A]"
                      >
                        <PackageSearch className="h-3.5 w-3.5 text-[#FF6B1A]" />
                        Track Status
                      </Link>
                      <a
                        href={`/api/orders/${order.id}/invoice`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B1A] px-3.5 py-2 text-xs font-extrabold text-black hover:bg-[#FF7F38]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Order Slip / Invoice
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

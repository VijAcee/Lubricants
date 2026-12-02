"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  Landmark,
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
  FileText,
  PackageSearch,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import type { ProductDTO } from "@/lib/catalog";
import { INDIAN_STATES, calculateShipping, formatINR } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface PlacedOrderResult {
  id: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  items: {
    id: string;
    productName: string;
    packSize: string;
    quantity: number;
    totalPrice: number;
  }[];
}

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const buyNowId = searchParams.get("buyNow");
  const buyNowQty = Math.max(1, Number(searchParams.get("qty") || 1));
  const initialCoupon = searchParams.get("coupon") || "";

  const {
    user,
    authLoading,
    cartItems,
    settings,
    razorpayConfigured,
    refreshCart,
    showToast,
  } = useStore();

  const [buyNowProduct, setBuyNowProduct] = useState<ProductDTO | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [shipLine1, setShipLine1] = useState("");
  const [shipLine2, setShipLine2] = useState("");
  const [shipCity, setShipCity] = useState("Vadodara");
  const [shipState, setShipState] = useState("Gujarat");
  const [shipPin, setShipPin] = useState("");
  const [gstin, setGstin] = useState("");

  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billName, setBillName] = useState("");
  const [billPhone, setBillPhone] = useState("");
  const [billLine1, setBillLine1] = useState("");
  const [billLine2, setBillLine2] = useState("");
  const [billCity, setBillCity] = useState("");
  const [billState, setBillState] = useState("Gujarat");
  const [billPin, setBillPin] = useState("");

  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<
    "ORDER_REQUEST" | "RAZORPAY" | "UPI" | "CARD" | "NETBANKING"
  >("ORDER_REQUEST");
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<PlacedOrderResult | null>(null);

  // Require login ONLY when placing an order (entering checkout), preserving guest cart
  useEffect(() => {
    if (!authLoading && !user) {
      const qs = searchParams.toString();
      const target = qs ? `/checkout?${qs}` : "/checkout";
      router.replace(`/login?redirect=${encodeURIComponent(target)}`);
    }
  }, [authLoading, user, router, searchParams]);

  // Load Buy Now single product if query param present
  useEffect(() => {
    if (!buyNowId) return;
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const found = (d.products ?? []).find((p: ProductDTO) => p.id === buyNowId);
        if (found) setBuyNowProduct(found);
      })
      .catch(() => {});
  }, [buyNowId]);

  // Pre-fill logged-in user details & default saved address
  useEffect(() => {
    if (!user) return;
    fetch("/api/account/addresses")
      .then((r) => r.json())
      .then((d) => {
        setCustomerName((prev) => prev || user.name);
        setCustomerEmail((prev) => prev || user.email);
        setCustomerPhone((prev) => prev || user.phone || "");
        const def = d.addresses?.[0];
        if (def) {
          setShipLine1((prev) => prev || def.line1);
          setShipLine2((prev) => prev || def.line2 || "");
          setShipCity((prev) => prev || def.city);
          setShipState(def.state || "Gujarat");
          setShipPin((prev) => prev || def.pinCode);
          setGstin((prev) => prev || def.gstin || "");
        }
      })
      .catch(() => {});
  }, [user]);

  const checkoutItems = buyNowProduct
    ? [{ product: buyNowProduct, quantity: buyNowQty }]
    : cartItems;

  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + (item.product.discountPrice ?? item.product.price) * item.quantity,
    0
  );

  // Validate initial coupon automatically when subtotal loads
  useEffect(() => {
    if (!initialCoupon || subtotal <= 0) return;
    fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: initialCoupon, subtotal }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.coupon) setDiscountAmount(d.coupon.discountAmount);
      })
      .catch(() => {});
  }, [initialCoupon, subtotal]);

  const applyCoupon = async () => {
    if (!couponCode.trim()) {
      setDiscountAmount(0);
      return;
    }
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode.trim(), subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDiscountAmount(0);
      showToast(data.error || "Invalid coupon", "error");
    } else {
      setDiscountAmount(data.coupon.discountAmount);
      showToast(`Applied ${data.coupon.code}`, "success");
    }
  };

  const flatRate = settings?.shippingFlatRate ?? 250;
  const threshold = settings?.freeShippingThreshold ?? 10000;
  const effectiveSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingCharge = calculateShipping(effectiveSubtotal, flatRate, threshold);
  const finalTotal = effectiveSubtotal + shippingCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setPlacing(true);

    const shippingAddress = {
      fullName: customerName,
      phone: customerPhone,
      line1: shipLine1,
      line2: shipLine2,
      city: shipCity,
      state: shipState,
      pinCode: shipPin,
      gstin,
    };

    const billingAddress = sameAsShipping
      ? shippingAddress
      : {
          fullName: billName || customerName,
          phone: billPhone || customerPhone,
          line1: billLine1,
          line2: billLine2,
          city: billCity,
          state: billState,
          pinCode: billPin,
          gstin,
        };

    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          billingAddress,
          paymentMethod,
          couponCode: discountAmount > 0 ? couponCode : "",
          notes,
          directItems: buyNowProduct
            ? [{ productId: buyNowProduct.id, quantity: buyNowQty }]
            : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          const qs = searchParams.toString();
          router.replace(`/login?redirect=${encodeURIComponent(qs ? `/checkout?${qs}` : "/checkout")}`);
          return;
        }
        setErrorMsg(data.error || "Checkout failed.");
        setPlacing(false);
        return;
      }

      if (data.mode === "ORDER_REQUEST" || data.mode === "COD") {
        await refreshCart();
        setCompletedOrder(data.order);
        showToast("Order submitted! Marked as Pending confirmation.", "success");
        setPlacing(false);
        return;
      }

      // Online Razorpay payment flow (when merchant keys are configured)
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setErrorMsg("Unable to load Razorpay Checkout SDK. Check network connectivity.");
        setPlacing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: data.currency,
        name: "Kaushal Lubricants",
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: "#FF6B1A" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/checkout/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: data.order.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              clearCart: data.clearCartOnVerify,
            }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            setErrorMsg(verifyData.error || "Payment verification failed.");
          } else {
            await refreshCart();
            setCompletedOrder(verifyData.order);
            showToast("Payment verified and order confirmed!", "success");
          }
          setPlacing(false);
        },
        modal: {
          ondismiss: () => {
            setErrorMsg("Payment cancelled before completion.");
            setPlacing(false);
          },
        },
      });

      rzp.open();
    } catch {
      setErrorMsg("Network error during checkout.");
      setPlacing(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="h-72 rounded-2xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-emerald-500/30 bg-[#13151B] p-8 text-center space-y-5">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
          <h1 className="text-3xl font-extrabold text-white">Order Submitted</h1>
          <p className="text-sm text-zinc-300">
            Thank you for ordering from <strong>Kaushal Lubricants</strong>. Your unique Order ID is{" "}
            <span className="font-mono font-bold text-[#FF6B1A]">
              {completedOrder.orderNumber}
            </span>
            .
          </p>
          <p className="text-xs text-amber-300 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
            Your order is currently <strong>Pending</strong>. An administrator from Kaushal
            Lubricants will contact you shortly to confirm availability, final pricing, and
            dispatch details.
          </p>

          <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 text-sm space-y-2 text-left">
            <div className="flex justify-between">
              <span className="text-zinc-400">Order Status</span>
              <span className="font-bold text-amber-300">{completedOrder.orderStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Order Method</span>
              <span className="font-semibold text-white">
                {completedOrder.paymentMethod === "ORDER_REQUEST"
                  ? "Order Request (Pay on Confirmation)"
                  : completedOrder.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Order Total</span>
              <span className="font-extrabold text-[#FF6B1A]">
                {formatINR(completedOrder.totalAmount)}
              </span>
            </div>
            {completedOrder.items?.length > 0 && (
              <div className="pt-2 border-t border-zinc-800 space-y-1 text-xs text-zinc-300">
                {completedOrder.items.map((it) => (
                  <div key={it.id} className="flex justify-between">
                    <span>
                      {it.productName} × {it.quantity}
                    </span>
                    <span>{formatINR(it.totalPrice)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/account/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] px-5 py-3 text-sm font-extrabold text-black hover:bg-[#FF7F38]"
            >
              View My Orders
            </Link>
            <Link
              href={`/track-order?order=${encodeURIComponent(completedOrder.orderNumber)}`}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-[#09090B] px-5 py-3 text-sm font-bold text-white hover:border-[#FF6B1A]"
            >
              <PackageSearch className="h-4 w-4" />
              Track Order
            </Link>
            <a
              href={`/api/orders/${completedOrder.id}/invoice`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-[#09090B] px-5 py-3 text-sm font-bold text-white hover:border-[#FF6B1A]"
            >
              <FileText className="h-4 w-4" />
              Order Slip
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="border-b border-zinc-800 pb-6 mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
          Authenticated Order Placement
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-white">Checkout &amp; Confirm Order</h1>
      </div>

      {checkoutItems.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-10 text-center space-y-4">
          <p className="text-white font-bold">Your shopping cart is empty.</p>
          <Link
            href="/shop"
            className="inline-block rounded-xl bg-[#FF6B1A] px-6 py-3 text-sm font-extrabold text-black"
          >
            Browse Lubricants
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left Form */}
          <div className="lg:col-span-2 space-y-6">
            {errorMsg && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/60 p-4 text-sm text-red-200">
                <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Contact Info */}
            <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-white">1. Customer Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-white">2. Delivery Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Delivery Address (Street / Plot / GIDC) *
                  </label>
                  <input
                    type="text"
                    required
                    value={shipLine1}
                    onChange={(e) => setShipLine1(e.target.value)}
                    placeholder="Plot / Workshop / Street address"
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Landmark / Area (Optional)
                  </label>
                  <input
                    type="text"
                    value={shipLine2}
                    onChange={(e) => setShipLine2(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={shipCity}
                    onChange={(e) => setShipCity(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">State *</label>
                  <select
                    value={shipState}
                    onChange={(e) => setShipState(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    value={shipPin}
                    onChange={(e) => setShipPin(e.target.value)}
                    placeholder="390010"
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    GSTIN (Optional for B2B Invoice)
                  </label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="24XXXXX1234X1Z5"
                    className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#FF6B1A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800">
                <label className="inline-flex items-center gap-2 text-sm text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameAsShipping}
                    onChange={(e) => setSameAsShipping(e.target.checked)}
                    className="h-4 w-4 accent-[#FF6B1A]"
                  />
                  Billing address is the same as delivery address
                </label>

                {!sameAsShipping && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={billName}
                      onChange={(e) => setBillName(e.target.value)}
                      placeholder="Billing Full Name / Company *"
                      className="rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      type="tel"
                      required
                      value={billPhone}
                      onChange={(e) => setBillPhone(e.target.value)}
                      placeholder="Billing Phone *"
                      className="rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      type="text"
                      required
                      value={billLine1}
                      onChange={(e) => setBillLine1(e.target.value)}
                      placeholder="Billing Address Line 1 *"
                      className="sm:col-span-2 rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      type="text"
                      value={billLine2}
                      onChange={(e) => setBillLine2(e.target.value)}
                      placeholder="Billing Address Line 2"
                      className="sm:col-span-2 rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white"
                    />
                    <input
                      type="text"
                      required
                      value={billCity}
                      onChange={(e) => setBillCity(e.target.value)}
                      placeholder="Billing City *"
                      className="rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white"
                    />
                    <select
                      value={billState}
                      onChange={(e) => setBillState(e.target.value)}
                      className="rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      pattern="\d{6}"
                      maxLength={6}
                      value={billPin}
                      onChange={(e) => setBillPin(e.target.value)}
                      placeholder="Billing PIN Code *"
                      className="rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm font-mono text-white"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Order Request & Future Online Payment */}
            <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-white">3. Order Confirmation Method</h2>
                <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                  <ShieldCheck className="h-4 w-4 text-[#FF6B1A]" />
                  No online payment required now
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("ORDER_REQUEST")}
                  className={`sm:col-span-2 flex items-start gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    paymentMethod === "ORDER_REQUEST"
                      ? "border-[#FF6B1A] bg-[#FF6B1A]/15"
                      : "border-zinc-800 bg-[#09090B] hover:border-zinc-700"
                  }`}
                >
                  <ClipboardCheck className="h-5 w-5 shrink-0 text-[#FF6B1A] mt-0.5" />
                  <div>
                    <p className="text-sm font-extrabold text-white">
                      Order Request — Confirm with Kaushal Lubricants
                    </p>
                    <p className="text-xs text-zinc-300 mt-0.5">
                      Submit your order as <strong>Pending</strong> without online payment. Our
                      team will contact you to confirm availability, payment, and delivery.
                    </p>
                  </div>
                </button>

                {[
                  {
                    id: "UPI" as const,
                    label: "UPI (Razorpay)",
                    sub: razorpayConfigured ? "Instant UPI checkout" : "Available once gateway configured",
                    icon: Smartphone,
                  },
                  {
                    id: "CARD" as const,
                    label: "Credit / Debit Cards",
                    sub: razorpayConfigured ? "Visa / Mastercard / RuPay" : "Available once gateway configured",
                    icon: CreditCard,
                  },
                  {
                    id: "NETBANKING" as const,
                    label: "Net Banking",
                    sub: razorpayConfigured ? "Major Indian banks" : "Available once gateway configured",
                    icon: Landmark,
                  },
                ].map((opt) => {
                  const selected = paymentMethod === opt.id;
                  const disabled = !razorpayConfigured;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                        selected
                          ? "border-[#FF6B1A] bg-[#FF6B1A]/15"
                          : "border-zinc-800 bg-[#09090B]"
                      } ${disabled ? "opacity-45 cursor-not-allowed" : "cursor-pointer hover:border-zinc-700"}`}
                    >
                      <opt.icon className="h-5 w-5 shrink-0 text-[#FF6B1A] mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-white">{opt.label}</p>
                        <p className="text-xs text-zinc-400">{opt.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">
                  Order Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery timing, transport details, or specific lubricant batch notes..."
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-3 text-sm text-white"
                />
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div>
            <div className="sticky top-28 rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-5">
              <h2 className="text-lg font-extrabold text-white">Order Summary</h2>

              <div className="divide-y divide-zinc-800/80 max-h-64 overflow-y-auto pr-1">
                {checkoutItems.map((item) => (
                  <div key={item.product.id} className="py-3 flex justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">{item.product.name}</p>
                      <p className="text-xs text-zinc-400">
                        Qty {item.quantity} × {item.product.packSize}
                      </p>
                    </div>
                    <span className="font-bold text-white shrink-0">
                      {formatINR(
                        (item.product.discountPrice ?? item.product.price) * item.quantity
                      )}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Coupon (e.g. SAMPLE10)"
                  className="flex-1 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-xs font-mono uppercase text-white"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-bold text-[#FF6B1A] hover:border-[#FF6B1A] cursor-pointer"
                >
                  Apply
                </button>
              </div>

              <div className="space-y-2 border-t border-zinc-800 pt-4 text-sm">
                <div className="flex justify-between text-zinc-300">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-300">
                  <span>Shipping Charges</span>
                  <span>{shippingCharge === 0 ? "FREE" : formatINR(shippingCharge)}</span>
                </div>
                <div className="flex justify-between border-t border-zinc-800 pt-3 text-lg font-extrabold text-white">
                  <span>Estimated Total</span>
                  <span className="text-[#FF6B1A]">{formatINR(finalTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={placing}
                className="w-full rounded-xl bg-[#FF6B1A] py-3.5 text-sm font-extrabold text-black hover:bg-[#FF7F38] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {placing
                  ? "Submitting Order..."
                  : paymentMethod === "ORDER_REQUEST"
                  ? "Confirm Order"
                  : `Pay ${formatINR(finalTotal)} via Razorpay`}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12">Loading checkout...</div>}>
      <CheckoutInner />
    </Suspense>
  );
}

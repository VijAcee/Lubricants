"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  Tag,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatINR, calculateShipping } from "@/lib/format";
import { ProductImagePlaceholder } from "@/components/ProductImagePlaceholder";

export default function CartPage() {
  const router = useRouter();
  const {
    cartItems,
    subtotal,
    freeShippingThreshold,
    settings,
    updateCartQuantity,
    removeFromCart,
    showToast,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    discountAmount: number;
  } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const flatRate = settings?.shippingFlatRate ?? 250;
  const discountAmount = appliedCoupon?.discountAmount ?? 0;
  const effectiveSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingCharge = calculateShipping(
    effectiveSubtotal,
    flatRate,
    freeShippingThreshold
  );
  const finalTotal = effectiveSubtotal + shippingCharge;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - effectiveSubtotal);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Invalid coupon code.", "error");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon(data.coupon);
        showToast(`Coupon ${data.coupon.code} applied!`, "success");
      }
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCheckout = () => {
    const query = appliedCoupon
      ? `?coupon=${encodeURIComponent(appliedCoupon.code)}`
      : "";
    router.push(`/checkout${query}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="border-b border-zinc-800 pb-6 mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
          Order Review
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-white">Shopping Cart</h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-12 text-center space-y-4">
          <ShoppingBag className="mx-auto h-12 w-12 text-zinc-600" />
          <h2 className="text-xl font-bold text-white">Your shopping cart is empty</h2>
          <p className="text-sm text-zinc-400">
            Explore our sample industrial & automotive lubricants catalogue to add items.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] px-6 py-3 text-sm font-extrabold text-black hover:bg-[#FF7F38]"
          >
            Continue Shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Free shipping indicator */}
            <div className="rounded-xl border border-zinc-800 bg-[#13151B] px-4 py-3 text-xs sm:text-sm text-zinc-300 flex items-center gap-3">
              <Truck className="h-5 w-5 shrink-0 text-[#FF6B1A]" />
              {remainingForFreeShipping > 0 ? (
                <span>
                  Add <strong className="text-white">{formatINR(remainingForFreeShipping)}</strong>{" "}
                  more to unlock <strong className="text-[#FF6B1A]">FREE standard shipping</strong>.
                </span>
              ) : (
                <span className="text-emerald-400 font-semibold">
                  Your order qualifies for FREE standard shipping!
                </span>
              )}
            </div>

            {cartItems.map((item) => {
              const unitPrice = item.product.discountPrice ?? item.product.price;
              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-zinc-800 bg-[#13151B] p-4"
                >
                  <Link
                    href={`/products/${item.product.slug}`}
                    className={`h-24 w-28 shrink-0 overflow-hidden rounded-xl ${
                      !item.product.images[0]
                        ? "bg-[#09090B]"
                        : item.product.images[0].startsWith("/images/generic/")
                        ? "bg-[#09090B]"
                        : "bg-white p-2"
                    }`}
                  >
                    {item.product.images[0] ? (
                      <img
                        src={item.product.images[0]}
                        alt={item.product.imageAlts?.[0] || item.product.name}
                        className={`h-full w-full ${
                          item.product.images[0].startsWith("/images/generic/")
                            ? "object-cover"
                            : "object-contain"
                        }`}
                      />
                    ) : (
                      <ProductImagePlaceholder compact />
                    )}
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span className="font-semibold text-[#FF6B1A]">
                        {item.product.brand.name}
                      </span>
                      <span>•</span>
                      <span className="font-mono">{item.product.viscosityGrade}</span>
                    </div>
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="block text-base font-bold text-white hover:text-[#FF6B1A] truncate"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-zinc-400">
                      Pack: {item.product.packSize} | SKU: {item.product.sku}
                    </p>
                    <p className="text-sm font-bold text-white pt-1">
                      {formatINR(unitPrice)}{" "}
                      <span className="text-xs font-normal text-zinc-500">per unit</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="inline-flex items-center rounded-lg border border-zinc-700 bg-[#09090B]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        className="p-2 text-zinc-300 hover:text-white cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        className="p-2 text-zinc-300 hover:text-white cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="w-24 text-right font-extrabold text-white text-sm">
                      {formatINR(unitPrice * item.quantity)}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id)}
                      className="rounded-lg p-2 text-zinc-400 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            <div className="pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#FF6B1A] hover:underline"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Summary Box */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-5">
              <h2 className="text-lg font-extrabold text-white">Order Summary</h2>

              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
                  <Tag className="h-3.5 w-3.5 text-[#FF6B1A]" />
                  Apply Coupon Code (Demo: SAMPLE10 / BULK500)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    className="flex-1 rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm font-mono uppercase text-white placeholder:text-zinc-600 focus:border-[#FF6B1A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={validatingCoupon}
                    className="rounded-lg border border-[#FF6B1A]/60 bg-[#FF6B1A]/15 px-4 py-2 text-xs font-bold text-[#FF6B1A] hover:bg-[#FF6B1A] hover:text-black transition-colors cursor-pointer"
                  >
                    {validatingCoupon ? "..." : "Apply"}
                  </button>
                </div>
                {appliedCoupon && (
                  <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300">
                    <span>
                      <strong>{appliedCoupon.code}</strong> applied (-
                      {formatINR(appliedCoupon.discountAmount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCouponInput("");
                      }}
                      className="underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              <div className="space-y-2.5 border-t border-zinc-800 pt-4 text-sm">
                <div className="flex justify-between text-zinc-300">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon Discount</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-300">
                  <span>Shipping Charges</span>
                  <span>{shippingCharge === 0 ? "FREE" : formatINR(shippingCharge)}</span>
                </div>
                <div className="flex justify-between border-t border-zinc-800 pt-3 text-lg font-extrabold text-white">
                  <span>Final Total</span>
                  <span className="text-[#FF6B1A]">{formatINR(finalTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] py-3.5 text-sm font-extrabold text-black hover:bg-[#FF7F38] transition-colors cursor-pointer"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


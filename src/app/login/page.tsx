"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, UserPlus, LogIn, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

function getSafeRedirect(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = getSafeRedirect(searchParams.get("redirect"));
  const { refreshAuth, refreshCart, showToast } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, phone, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
      } else {
        await refreshAuth();
        await refreshCart();
        showToast(
          mode === "login"
            ? `Welcome back, ${data.user.name}!`
            : "Account created! Proceeding with your order.",
          "success"
        );
        if (redirectTarget) {
          router.push(redirectTarget);
        } else {
          router.push(data.user.role === "ADMIN" ? "/admin" : "/account");
        }
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const isFromCheckout = Boolean(redirectTarget?.startsWith("/checkout"));

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-zinc-800 bg-[#13151B] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF6B1A]/15 text-[#FF6B1A]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">
            {mode === "login" ? "Customer Sign In" : "Create Customer Account"}
          </h1>
          <p className="text-xs text-zinc-400">
            Kaushal Lubricants — Makarpura GIDC, Vadodara
          </p>
        </div>

        {isFromCheckout && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#FF6B1A]/40 bg-[#FF6B1A]/10 p-3.5 text-xs text-zinc-200">
            <ShoppingBag className="h-4 w-4 shrink-0 text-[#FF6B1A] mt-0.5" />
            <span>
              Please sign in or register to place your order.{" "}
              <strong className="text-white">Your shopping cart is preserved</strong> and you will
              return directly to checkout.
            </span>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 rounded-xl border border-zinc-800 bg-[#09090B] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
              mode === "login" ? "bg-[#FF6B1A] text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
              mode === "register" ? "bg-[#FF6B1A] text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Register
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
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
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">
              Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#FF6B1A] py-3 text-sm font-extrabold text-black hover:bg-[#FF7F38] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? isFromCheckout
                ? "Sign In & Continue to Checkout"
                : "Sign In"
              : isFromCheckout
              ? "Create Account & Continue to Checkout"
              : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-14">
          <div className="h-96 rounded-3xl bg-zinc-900 animate-pulse" />
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  MapPin,
  Package,
  Heart,
  LogOut,
  Plus,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { INDIAN_STATES } from "@/lib/format";

interface AddressItem {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pinCode: string;
  gstin: string | null;
  isDefault: boolean;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, authLoading, logout, refreshAuth, showToast } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Plant / Office");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrLine2, setAddrLine2] = useState("");
  const [addrCity, setAddrCity] = useState("Vadodara");
  const [addrState, setAddrState] = useState("Gujarat");
  const [addrPin, setAddrPin] = useState("");
  const [addrGstin, setAddrGstin] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/account/addresses")
      .then((r) => r.json())
      .then((d) => {
        setName(user.name);
        setPhone(user.phone || "");
        setAddrName(user.name);
        setAddrPhone(user.phone || "");
        setAddresses(d.addresses ?? []);
      })
      .catch(() => {});
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      if (res.ok) {
        await refreshAuth();
        showToast("Profile updated.", "success");
      } else {
        showToast("Failed to update profile.", "error");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addrLabel,
        fullName: addrName,
        phone: addrPhone,
        line1: addrLine1,
        line2: addrLine2,
        city: addrCity,
        state: addrState,
        pinCode: addrPin,
        gstin: addrGstin,
        isDefault: addresses.length === 0,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Invalid address", "error");
      return;
    }
    setAddresses((prev) => [data.address, ...prev]);
    setShowAddForm(false);
    setAddrLine1("");
    setAddrLine2("");
    setAddrPin("");
    showToast("Delivery address saved.", "success");
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast("Address removed.", "info");
  };

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-64 rounded-2xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
            Customer Portal
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-white">My Account</h1>
          <p className="mt-1 text-sm text-zinc-400">{user.email}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] px-4 py-2.5 text-xs font-extrabold text-black"
            >
              <ShieldCheck className="h-4 w-4" />
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-[#13151B] px-4 py-2.5 text-xs font-bold text-zinc-200 hover:border-red-500/60 hover:text-red-300 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Quick navigation cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/account/orders"
          className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 hover:border-[#FF6B1A]/60 transition-colors flex items-center gap-4"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF6B1A]/15 text-[#FF6B1A]">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold text-white">Order History & Invoices</p>
            <p className="text-xs text-zinc-400">View orders, track dispatch & print invoices</p>
          </div>
        </Link>

        <Link
          href="/wishlist"
          className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 hover:border-[#FF6B1A]/60 transition-colors flex items-center gap-4"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF6B1A]/15 text-[#FF6B1A]">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold text-white">Saved Wishlist</p>
            <p className="text-xs text-zinc-400">Quick reorder your preferred lubricant grades</p>
          </div>
        </Link>

        <Link
          href="/track-order"
          className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 hover:border-[#FF6B1A]/60 transition-colors flex items-center gap-4"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF6B1A]/15 text-[#FF6B1A]">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold text-white">Order Tracking</p>
            <p className="text-xs text-zinc-400">Live order milestone & carrier number lookup</p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Profile Form */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-5 h-fit">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-[#FF6B1A]" />
            <h2 className="text-lg font-extrabold text-white">Profile Information</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B]/60 px-3.5 py-2.5 text-sm text-zinc-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="w-full rounded-xl bg-[#FF6B1A] py-3 text-sm font-extrabold text-black hover:bg-[#FF7F38] cursor-pointer"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>

        {/* Saved Addresses */}
        <div className="lg:col-span-3 rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#FF6B1A]" />
              <h2 className="text-lg font-extrabold text-white">Saved Delivery Addresses</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF6B1A]/60 bg-[#FF6B1A]/15 px-3 py-1.5 text-xs font-bold text-[#FF6B1A] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {showAddForm ? "Cancel" : "Add Address"}
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddAddress}
              className="rounded-xl border border-zinc-800 bg-[#09090B] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <input
                type="text"
                required
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (e.g. Makarpura Plant)"
                className="rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                value={addrName}
                onChange={(e) => setAddrName(e.target.value)}
                placeholder="Recipient Name *"
                className="rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm text-white"
              />
              <input
                type="tel"
                required
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                placeholder="Phone *"
                className="rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={addrGstin}
                onChange={(e) => setAddrGstin(e.target.value.toUpperCase())}
                placeholder="GSTIN (Optional)"
                className="rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                value={addrLine1}
                onChange={(e) => setAddrLine1(e.target.value)}
                placeholder="Plot / Street Address Line 1 *"
                className="sm:col-span-2 rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                value={addrLine2}
                onChange={(e) => setAddrLine2(e.target.value)}
                placeholder="Area / Landmark Line 2"
                className="sm:col-span-2 rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                placeholder="City *"
                className="rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm text-white"
              />
              <select
                value={addrState}
                onChange={(e) => setAddrState(e.target.value)}
                className="rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm text-white"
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
                value={addrPin}
                onChange={(e) => setAddrPin(e.target.value)}
                placeholder="6-digit PIN Code *"
                className="rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2 text-sm font-mono text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#FF6B1A] py-2 text-sm font-extrabold text-black hover:bg-[#FF7F38] cursor-pointer"
              >
                Save Address
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="text-sm text-zinc-400">No saved delivery addresses yet.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-zinc-800 bg-[#09090B] p-4"
                >
                  <div className="text-sm space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="rounded bg-[#FF6B1A]/15 px-2 py-0.5 text-[10px] font-bold text-[#FF6B1A]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-zinc-300">
                      {addr.fullName} — {addr.phone}
                    </p>
                    <p className="text-zinc-400 text-xs">
                      {addr.line1} {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                      {addr.state} - {addr.pinCode}
                    </p>
                    {addr.gstin && (
                      <p className="text-xs font-mono text-zinc-500">GSTIN: {addr.gstin}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


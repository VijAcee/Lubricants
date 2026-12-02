"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Globe,
  Tag,
  Users,
  MessageSquare,
  BarChart3,
  Settings,
  ShieldCheck,
  TrendingUp,
  Lock,
  LogOut,
  ChevronDown,
  ChevronUp,
  Star,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import type { ProductDTO } from "@/lib/catalog";
import { ORDER_STATUS_META, formatINR, normalizeOrderStatus } from "@/lib/format";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import {
  AdminCouponsTab,
  AdminOrdersTab,
  AdminReportsTab,
  type AdminOrder,
} from "@/components/admin/AdminOperationsTabs";

type TabId =
  | "overview"
  | "products"
  | "orders"
  | "website"
  | "coupons"
  | "customers"
  | "enquiries"
  | "reports"
  | "settings";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  location: string;
  orderCount: number;
  totalSpend: number;
  orders: {
    id: string;
    orderNumber: string;
    totalAmount: number;
    orderStatus: string;
    paymentStatus: string;
    createdAt: string;
    items: { id: string; productName: string; quantity: number; totalPrice: number }[];
  }[];
}

export default function AdminDashboardPage() {
  const { user, authLoading, refreshAuth, logout, showToast } = useStore();
  const [tab, setTab] = useState<TabId>("overview");

  // Secure Admin Login Form State (never prefilled with exposed credentials)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [overview, setOverview] = useState<{
    metrics: {
      totalSales: number;
      paidSales: number;
      totalOrders: number;
      pendingOrders: number;
      totalProducts: number;
      lowStockCount: number;
      customersCount: number;
      newEnquiriesCount: number;
    };
    revenueSeries: { date: string; revenue: number; orders: number }[];
    recentOrders: AdminOrder[];
    lowStockProducts: { id: string; name: string; sku: string; stock: number }[];
  } | null>(null);

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<
    {
      id: string;
      name: string;
      slug: string;
      description: string;
      imageUrl: string;
      sortOrder: number;
      _count: { products: number };
    }[]
  >([]);
  const [brands, setBrands] = useState<
    {
      id: string;
      name: string;
      slug: string;
      description: string;
      isFeatured: boolean;
      _count: { products: number };
    }[]
  >([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [coupons, setCoupons] = useState<
    {
      id: string;
      code: string;
      description: string;
      discountType: string;
      discountValue: number;
      minOrderAmount: number;
      maxDiscount: number | null;
      isActive: boolean;
      usageCount: number;
    }[]
  >([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null);
  const [enquiries, setEnquiries] = useState<
    {
      id: string;
      name: string;
      email: string;
      phone: string;
      company: string | null;
      subject: string;
      message: string;
      status: string;
      createdAt: string;
    }[]
  >([]);
  const [subscribers, setSubscribers] = useState<{ id: string; email: string; createdAt: string }[]>(
    []
  );

  // Taxonomy creation inputs
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandDesc, setNewBrandDesc] = useState("");

  // Store & Homepage Featured Content Settings state
  const [settingsForm, setSettingsForm] = useState({
    businessName: "Kaushal Lubricants",
    tagline: "Your Trusted Partner for Automotive & Industrial Lubricants",
    heroTitle: "Your Trusted Partner for Automotive & Industrial Lubricants",
    heroSubtitle:
      "Supplying genuine lubricants from leading global brands for two-wheelers, cars, commercial vehicles, agricultural equipment, and industrial machinery since the mid-1990s.",
    address:
      "36/1 & 36/29, Abhishek Complex, GIDC Vadsar Road, Near Bank of Baroda, Makarpura GIDC, Vadodara, Gujarat, India",
    whatsappNumber: "",
    phone: "",
    email: "",
    gstin: "",
    openingHours:
      "Monday–Saturday: ~8:30 AM – 7:00 PM / 7:30 PM | Sunday: ~8:30 AM / 9:00 AM – 12:30 PM",
    shippingFlatRate: 250,
    freeShippingThreshold: 10000,
    announcementText: "",
  });

  const loadAll = useCallback(async () => {
    const [ov, pr, ca, br, or, cp, cu, en, st] = await Promise.all([
      fetch("/api/admin/overview").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/products").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/categories").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/brands").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/orders").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/coupons").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/customers").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/enquiries").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/settings").then((r) => (r.ok ? r.json() : null)),
    ]);

    if (ov) setOverview(ov);
    if (pr) setProducts(pr.products ?? []);
    if (ca) setCategories(ca.categories ?? []);
    if (br) setBrands(br.brands ?? []);
    if (or) setOrders(or.orders ?? []);
    if (cp) setCoupons(cp.coupons ?? []);
    if (cu) setCustomers(cu.customers ?? []);
    if (en) {
      setEnquiries(en.enquiries ?? []);
      setSubscribers(en.subscribers ?? []);
    }
    if (st?.settings) setSettingsForm((prev) => ({ ...prev, ...st.settings }));
  }, []);

  useEffect(() => {
    if (user?.role === "ADMIN") {
      void Promise.resolve().then(() => loadAll());
    }
  }, [user, loadAll]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid administrator credentials.");
      } else if (data.user?.role !== "ADMIN") {
        setLoginError("This account does not have administrator privileges.");
      } else {
        await refreshAuth();
        showToast("Signed in to Admin Dashboard.", "success");
      }
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="h-72 rounded-2xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-zinc-800 bg-[#13151B] p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF6B1A]/15 text-[#FF6B1A]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-white">Admin Login</h1>
            <p className="text-xs text-zinc-400">
              Secure authentication required for Kaushal Lubricants Admin Dashboard access.
            </p>
          </div>

          {user && user.role !== "ADMIN" && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 space-y-2">
              <p>
                Signed in as customer <strong>{user.email}</strong>. Only authorized administrators
                can access the dashboard.
              </p>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 px-3 py-1.5 font-bold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out &amp; Switch Account
              </button>
            </div>
          )}

          {loginError && (
            <div className="rounded-lg border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">
                Administrator Email *
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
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
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B1A] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] py-3 text-sm font-extrabold text-black hover:bg-[#FF7F38] disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              {loggingIn ? "Verifying..." : "Sign In to Admin Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const maxRev = Math.max(1, ...(overview?.revenueSeries.map((r) => r.revenue) ?? [1]));

  const navItems: {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Product Management", icon: Package },
    { id: "orders", label: "Order Management", icon: ShoppingBag },
    { id: "customers", label: "Customer Management", icon: Users },
    { id: "website", label: "Website Management", icon: Globe },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "enquiries", label: "Enquiries", icon: MessageSquare },
    { id: "reports", label: "Sales Reports", icon: BarChart3 },
    { id: "settings", label: "Store Settings", icon: Settings },
  ];

  const toggleProductFlag = async (
    id: string,
    field: "isFeatured" | "isBestSeller" | "isNewArrival",
    value: boolean
  ) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      showToast("Homepage featured flags updated.", "success");
      await loadAll();
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B1A]">
            Kaushal Lubricants Control Center
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <span>
            Signed in as <strong className="text-white">{user.email}</strong>
          </span>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 font-bold text-zinc-200 hover:border-red-500 hover:text-red-300 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Tab Bar */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
              tab === item.id
                ? "border-[#FF6B1A] bg-[#FF6B1A] text-black"
                : "border-zinc-800 bg-[#13151B] text-zinc-300 hover:border-zinc-700"
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "overview" && overview && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Order Value", value: formatINR(overview.metrics.totalSales) },
              { label: "Total Orders", value: String(overview.metrics.totalOrders) },
              { label: "Pending / Confirming", value: String(overview.metrics.pendingOrders) },
              { label: "Low Stock SKUs", value: String(overview.metrics.lowStockCount) },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5"
              >
                <span className="text-xs text-zinc-400">{m.label}</span>
                <p className="mt-1 text-2xl font-extrabold text-white">{m.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-[#FF6B1A]" />
                  7-Day Order Activity
                </h2>
                <span className="text-xs text-zinc-400">
                  Customers: {overview.metrics.customersCount}
                </span>
              </div>
              <div className="flex items-end gap-3 h-44 pt-4">
                {overview.revenueSeries.map((day) => {
                  const pct = Math.max(6, Math.round((day.revenue / maxRev) * 100));
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex-1 flex items-end">
                        <div
                          style={{ height: `${pct}%` }}
                          title={`${day.date}: ${formatINR(day.revenue)} (${day.orders} orders)`}
                          className="w-full rounded-t-lg bg-gradient-to-t from-[#FF6B1A]/70 to-[#FF6B1A] transition-all"
                        />
                      </div>
                      <span className="text-[10px] text-zinc-400">{day.date}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4">
              <h2 className="text-base font-extrabold text-white">Low Stock Alerts (≤ 10)</h2>
              {overview.lowStockProducts.length === 0 ? (
                <p className="text-xs text-zinc-400">All products are well stocked.</p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {overview.lowStockProducts.map((lp) => (
                    <div
                      key={lp.id}
                      className="flex items-center justify-between rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold text-white truncate">{lp.name}</p>
                        <p className="font-mono text-zinc-500">{lp.sku}</p>
                      </div>
                      <span className="rounded bg-amber-500/15 px-2 py-0.5 font-bold text-amber-300 shrink-0">
                        {lp.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "products" && (
        <AdminProductsTab
          products={products}
          categories={categories}
          brands={brands}
          onReload={loadAll}
        />
      )}

      {tab === "orders" && <AdminOrdersTab orders={orders} onReload={loadAll} />}

      {tab === "customers" && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-white">Customer Management</h2>
            <p className="text-xs text-zinc-400">
              View registered customers, contact details, and inspect each customer&apos;s complete
              order history.
            </p>
          </div>
          <div className="space-y-3">
            {customers.map((c) => {
              const isOpen = expandedCustomerId === c.id;
              return (
                <div
                  key={c.id}
                  className="rounded-2xl border border-zinc-800 bg-[#13151B] overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs sm:text-sm">
                    <div>
                      <p className="font-bold text-white">{c.name}</p>
                      <p className="text-xs text-zinc-400">
                        {c.email} • {c.phone || "No phone"} • {c.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-xs text-zinc-400 block">
                          {c.orderCount} order(s)
                        </span>
                        <span className="font-extrabold text-[#FF6B1A]">
                          {formatINR(c.totalSpend)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedCustomerId(isOpen ? null : c.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-[#09090B] px-3 py-1.5 text-xs font-bold text-white hover:border-[#FF6B1A] cursor-pointer"
                      >
                        {isOpen ? (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" /> Hide Orders
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" /> Order History
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-zinc-800 bg-[#09090B] p-4 space-y-2.5 text-xs">
                      {c.orders.length === 0 ? (
                        <p className="text-zinc-500">No orders placed by this customer yet.</p>
                      ) : (
                        c.orders.map((ord) => {
                          const norm = normalizeOrderStatus(ord.orderStatus);
                          return (
                            <div
                              key={ord.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-[#13151B] px-3 py-2"
                            >
                              <div>
                                <span className="font-mono font-bold text-[#FF6B1A]">
                                  {ord.orderNumber}
                                </span>{" "}
                                <span className="text-zinc-400">
                                  ({new Date(ord.createdAt).toLocaleDateString("en-IN")})
                                </span>
                                <p className="text-zinc-300 mt-0.5">
                                  {ord.items
                                    .map((it) => `${it.productName} × ${it.quantity}`)
                                    .join(", ")}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`rounded border px-2 py-0.5 font-bold ${
                                    ORDER_STATUS_META[norm]?.colorClass || ""
                                  }`}
                                >
                                  {ORDER_STATUS_META[norm]?.label || norm}
                                </span>
                                <span className="font-bold text-white">
                                  {formatINR(ord.totalAmount)}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "website" && (
        <div className="space-y-8">
          {/* Homepage Featured Content Editor */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/settings", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...settingsForm,
                  shippingFlatRate: Number(settingsForm.shippingFlatRate),
                  freeShippingThreshold: Number(settingsForm.freeShippingThreshold),
                }),
              });
              if (res.ok) showToast("Homepage featured content updated!", "success");
              else showToast("Failed to update homepage content.", "error");
            }}
            className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4 text-sm"
          >
            <h2 className="text-lg font-extrabold text-white">Homepage Featured Content</h2>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Top Announcement Banner
                </label>
                <input
                  value={settingsForm.announcementText}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Homepage Main Heading</label>
                <input
                  value={settingsForm.heroTitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroTitle: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Homepage Subheading</label>
                <textarea
                  rows={2}
                  value={settingsForm.heroSubtitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-3 text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#FF6B1A] px-5 py-2.5 text-xs font-extrabold text-black hover:bg-[#FF7F38] cursor-pointer"
            >
              Save Homepage Content
            </button>
          </form>

          {/* Manage Featured Products */}
          <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-[#FF6B1A]" />
              <h2 className="text-lg font-extrabold text-white">Manage Featured Products</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-800 text-zinc-400 uppercase">
                  <tr>
                    <th className="py-2 pr-4">Product</th>
                    <th className="py-2 px-3">Popular / Best Seller</th>
                    <th className="py-2 px-3">Recent / Specialty</th>
                    <th className="py-2 px-3">Featured</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-4 font-semibold text-white">{p.name}</td>
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          checked={p.isBestSeller}
                          onChange={(e) =>
                            toggleProductFlag(p.id, "isBestSeller", e.target.checked)
                          }
                          className="accent-[#FF6B1A] cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          checked={p.isNewArrival}
                          onChange={(e) =>
                            toggleProductFlag(p.id, "isNewArrival", e.target.checked)
                          }
                          className="accent-[#FF6B1A] cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          checked={p.isFeatured}
                          onChange={(e) =>
                            toggleProductFlag(p.id, "isFeatured", e.target.checked)
                          }
                          className="accent-[#FF6B1A] cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Categories & Brands Management */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-white">Update Product Categories</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/categories", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: newCatName, description: newCatDesc }),
                  });
                  if (res.ok) {
                    setNewCatName("");
                    setNewCatDesc("");
                    showToast("Category added.", "success");
                    await loadAll();
                  }
                }}
                className="space-y-2 text-xs"
              >
                <input
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New Category Name"
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                />
                <input
                  required
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short category description"
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#FF6B1A] px-4 py-2 font-extrabold text-black cursor-pointer"
                >
                  Add Category
                </button>
              </form>
              <div className="divide-y divide-zinc-800 text-xs">
                {categories.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white">{c.name}</p>
                      <p className="text-zinc-500">{c._count.products} products</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await fetch(`/api/admin/categories?id=${c.id}`, {
                          method: "DELETE",
                        });
                        const d = await res.json();
                        if (!res.ok) showToast(d.error || "Cannot delete", "error");
                        else await loadAll();
                      }}
                      className="text-zinc-500 hover:text-red-400 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-white">Manage Brands</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/brands", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: newBrandName, description: newBrandDesc }),
                  });
                  if (res.ok) {
                    setNewBrandName("");
                    setNewBrandDesc("");
                    showToast("Brand added.", "success");
                    await loadAll();
                  }
                }}
                className="space-y-2 text-xs"
              >
                <input
                  required
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  placeholder="New Brand Name"
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                />
                <input
                  required
                  value={newBrandDesc}
                  onChange={(e) => setNewBrandDesc(e.target.value)}
                  placeholder="Short brand description"
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#FF6B1A] px-4 py-2 font-extrabold text-black cursor-pointer"
                >
                  Add Brand
                </button>
              </form>
              <div className="divide-y divide-zinc-800 text-xs">
                {brands.map((b) => (
                  <div key={b.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white">{b.name}</p>
                      <p className="text-zinc-500">{b._count.products} products</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await fetch(`/api/admin/brands?id=${b.id}`, {
                          method: "DELETE",
                        });
                        const d = await res.json();
                        if (!res.ok) showToast(d.error || "Cannot delete", "error");
                        else await loadAll();
                      }}
                      className="text-zinc-500 hover:text-red-400 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "coupons" && <AdminCouponsTab coupons={coupons} onReload={loadAll} />}

      {tab === "enquiries" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-extrabold text-white">Customer Enquiries</h2>
            {enquiries.length === 0 ? (
              <p className="text-sm text-zinc-400">No enquiries submitted yet.</p>
            ) : (
              enquiries.map((eq) => (
                <div
                  key={eq.id}
                  className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-white">{eq.subject}</p>
                      <p className="text-xs text-zinc-400">
                        {eq.name} ({eq.email}, {eq.phone}){eq.company ? ` • ${eq.company}` : ""}
                      </p>
                    </div>
                    <select
                      value={eq.status}
                      onChange={async (e) => {
                        await fetch("/api/admin/enquiries", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: eq.id, status: e.target.value }),
                        });
                        await loadAll();
                      }}
                      className="rounded-lg border border-zinc-700 bg-[#09090B] px-2.5 py-1 text-xs text-white"
                    >
                      <option value="NEW">NEW</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </div>
                  <p className="text-sm text-zinc-300">{eq.message}</p>
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-[#13151B] p-5 space-y-3 h-fit">
            <h3 className="text-base font-extrabold text-white">
              Newsletter Subscribers ({subscribers.length})
            </h3>
            <div className="space-y-2 text-xs text-zinc-300">
              {subscribers.map((s) => (
                <div key={s.id} className="rounded bg-[#09090B] px-3 py-2">
                  {s.email}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "reports" && <AdminReportsTab />}

      {tab === "settings" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/admin/settings", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...settingsForm,
                shippingFlatRate: Number(settingsForm.shippingFlatRate),
                freeShippingThreshold: Number(settingsForm.freeShippingThreshold),
              }),
            });
            if (res.ok) {
              showToast("Store settings updated!", "success");
            } else {
              showToast("Failed to save settings.", "error");
            }
          }}
          className="rounded-2xl border border-zinc-800 bg-[#13151B] p-6 space-y-4 max-w-3xl text-sm"
        >
          <h2 className="text-xl font-extrabold text-white">
            Verified Business &amp; Store Settings
          </h2>
          <p className="text-xs text-zinc-400">
            Update verified contact numbers, WhatsApp Business number, GSTIN, and shipping rates
            here.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Business Name</label>
              <input
                value={settingsForm.businessName}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, businessName: e.target.value })
                }
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Verified WhatsApp Number (with country code, e.g. 9198XXXXXXXX)
              </label>
              <input
                value={settingsForm.whatsappNumber}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                }
                placeholder="9198XXXXXXXX"
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Business Phone</label>
              <input
                value={settingsForm.phone}
                onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Support Email</label>
              <input
                value={settingsForm.email}
                onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">GSTIN</label>
              <input
                value={settingsForm.gstin}
                onChange={(e) => setSettingsForm({ ...settingsForm, gstin: e.target.value })}
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Opening Hours</label>
              <input
                value={settingsForm.openingHours}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, openingHours: e.target.value })
                }
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Standard Shipping Charge (₹)
              </label>
              <input
                type="number"
                value={settingsForm.shippingFlatRate}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    shippingFlatRate: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                value={settingsForm.freeShippingThreshold}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    freeShippingThreshold: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Address</label>
            <input
              value={settingsForm.address}
              onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
              className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-white"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[#FF6B1A] px-6 py-3 text-sm font-extrabold text-black hover:bg-[#FF7F38] cursor-pointer"
          >
            Save Store Settings
          </button>
        </form>
      )}
    </div>
  );
}

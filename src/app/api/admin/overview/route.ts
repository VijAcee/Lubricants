import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const [orders, products, customersCount, enquiriesCount] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.product.findMany({
      include: {
        category: { select: { name: true } },
        brand: { select: { name: true } },
      },
      orderBy: { stock: "asc" },
    }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.enquiry.count({ where: { status: "NEW" } }),
  ]);

  const activeOrders = orders.filter((o) => o.orderStatus !== "CANCELLED");
  const totalSales = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const paidSales = activeOrders
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  // Daily revenue buckets (last 7 days)
  const dailyMap = new Map<string, { date: string; revenue: number; orders: number }>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, {
      date: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      revenue: 0,
      orders: 0,
    });
  }

  for (const ord of activeOrders) {
    const key = ord.createdAt.toISOString().slice(0, 10);
    const bucket = dailyMap.get(key);
    if (bucket) {
      bucket.revenue += ord.totalAmount;
      bucket.orders += 1;
    }
  }

  const lowStockProducts = products.filter((p) => p.stock <= 10);

  return NextResponse.json({
    metrics: {
      totalSales,
      paidSales,
      totalOrders: orders.length,
      pendingOrders: orders.filter(
        (o) =>
          o.orderStatus === "PENDING" ||
          o.orderStatus === "PLACED" ||
          o.orderStatus === "CONFIRMED"
      ).length,
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length,
      customersCount,
      newEnquiriesCount: enquiriesCount,
    },
    revenueSeries: Array.from(dailyMap.values()),
    recentOrders: orders.slice(0, 8),
    lowStockProducts: lowStockProducts.slice(0, 8),
  });
}


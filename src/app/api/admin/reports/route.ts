import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const fromStr = searchParams.get("from");
  const toStr = searchParams.get("to");
  const format = searchParams.get("format");

  const where: Record<string, unknown> = {};
  if (fromStr || toStr) {
    const createdAt: Record<string, Date> = {};
    if (fromStr) createdAt.gte = new Date(fromStr);
    if (toStr) {
      const end = new Date(toStr);
      end.setHours(23, 59, 59, 999);
      createdAt.lte = end;
    }
    where.createdAt = createdAt;
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  const nonCancelled = orders.filter((o) => o.orderStatus !== "CANCELLED");
  const grossSales = nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalDiscount = nonCancelled.reduce((sum, o) => sum + o.discountAmount, 0);
  const totalShipping = nonCancelled.reduce((sum, o) => sum + o.shippingCharge, 0);
  const paidRevenue = nonCancelled
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  if (format === "csv") {
    const header = [
      "Order Number",
      "Date",
      "Customer",
      "Email",
      "Phone",
      "State",
      "Payment Method",
      "Payment Status",
      "Order Status",
      "Subtotal (INR)",
      "Discount (INR)",
      "Shipping (INR)",
      "Total (INR)",
    ].join(",");

    const lines = orders.map((o) =>
      [
        o.orderNumber,
        o.createdAt.toISOString(),
        `"${o.customerName.replace(/"/g, '""')}"`,
        o.customerEmail,
        o.customerPhone,
        `"${o.state}"`,
        o.paymentMethod,
        o.paymentStatus,
        o.orderStatus,
        o.subtotal,
        o.discountAmount,
        o.shippingCharge,
        o.totalAmount,
      ].join(",")
    );

    const csv = [header, ...lines].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="kaushal-lubricants-sales-report.csv"`,
      },
    });
  }

  return NextResponse.json({
    summary: {
      totalOrders: orders.length,
      cancelledOrders: orders.filter((o) => o.orderStatus === "CANCELLED").length,
      grossSales,
      paidRevenue,
      totalDiscount,
      totalShipping,
    },
    orders,
  });
}


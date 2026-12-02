import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/catalog";
import { safeJsonParse } from "@/lib/format";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to download invoices." }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id }, { orderNumber: id }],
    },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (user.role !== "ADMIN" && order.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const settings = await getStoreSettings();
  const ship = safeJsonParse<Record<string, string>>(order.shippingAddress, {});
  const bill = safeJsonParse<Record<string, string>>(order.billingAddress, {});

  const rowsHtml = order.items
    .map(
      (item, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(item.productName)}</strong><br/><small>SKU: ${escapeHtml(item.productSku)} | ${escapeHtml(item.packSize)}</small></td>
        <td style="text-align:center;">${item.quantity}</td>
        <td style="text-align:right;">₹${item.unitPrice.toLocaleString("en-IN")}</td>
        <td style="text-align:right;">₹${item.totalPrice.toLocaleString("en-IN")}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(order.orderNumber)} - ${escapeHtml(settings.businessName)}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; padding: 32px; background: #fff; }
    .header { display: flex; justify-content: space-between; border-bottom: 3px solid #FF6B1A; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 800; letter-spacing: 0.04em; color: #111; }
    .brand span { color: #FF6B1A; }
    .meta { text-align: right; font-size: 13px; line-height: 1.5; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; font-size: 13px; }
    .box { border: 1px solid #e5e7eb; padding: 14px; border-radius: 6px; }
    .box h3 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; color: #6b7280; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
    th { background: #18181b; color: #fff; text-align: left; padding: 10px; }
    td { border-bottom: 1px solid #e5e7eb; padding: 10px; vertical-align: top; }
    .totals { margin-left: auto; width: 300px; font-size: 14px; }
    .totals div { display: flex; justify-content: space-between; padding: 6px 0; }
    .totals .grand { font-weight: 800; font-size: 16px; border-top: 2px solid #111; padding-top: 10px; margin-top: 6px; }
    .actions { margin-top: 24px; text-align: center; }
    .btn { background: #FF6B1A; color: #fff; border: 0; padding: 10px 20px; font-weight: 700; border-radius: 6px; cursor: pointer; }
    @media print { .actions { display: none; } body { padding: 16px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">KAUSHAL <span>LUBRICANTS</span></div>
      <div style="font-size:13px;color:#4b5563;margin-top:4px;">${escapeHtml(settings.address)}</div>
      ${settings.gstin ? `<div style="font-size:12px;color:#4b5563;">GSTIN: ${escapeHtml(settings.gstin)}</div>` : `<div style="font-size:12px;color:#9ca3af;">GSTIN: Update in Store Settings</div>`}
    </div>
    <div class="meta">
      <div><strong>ORDER INVOICE</strong></div>
      <div>Order #: <strong>${escapeHtml(order.orderNumber)}</strong></div>
      <div>Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}</div>
      <div>Payment: ${escapeHtml(order.paymentMethod)} (${escapeHtml(order.paymentStatus)})</div>
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <h3>Billed To</h3>
      <div><strong>${escapeHtml(bill.fullName || order.customerName)}</strong></div>
      <div>${escapeHtml(bill.line1 || "")} ${escapeHtml(bill.line2 || "")}</div>
      <div>${escapeHtml(bill.city || "")}, ${escapeHtml(bill.state || order.state)} - ${escapeHtml(bill.pinCode || order.pinCode)}</div>
      <div>Phone: ${escapeHtml(bill.phone || order.customerPhone)}</div>
      ${bill.gstin ? `<div>Buyer GSTIN: ${escapeHtml(bill.gstin)}</div>` : ""}
    </div>
    <div class="box">
      <h3>Shipped To</h3>
      <div><strong>${escapeHtml(ship.fullName || order.customerName)}</strong></div>
      <div>${escapeHtml(ship.line1 || "")} ${escapeHtml(ship.line2 || "")}</div>
      <div>${escapeHtml(ship.city || "")}, ${escapeHtml(ship.state || order.state)} - ${escapeHtml(ship.pinCode || order.pinCode)}</div>
      <div>Phone: ${escapeHtml(ship.phone || order.customerPhone)}</div>
      <div>Email: ${escapeHtml(order.customerEmail)}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:40px;">#</th>
        <th>Product Description</th>
        <th style="width:70px;text-align:center;">Qty</th>
        <th style="width:110px;text-align:right;">Unit Price</th>
        <th style="width:120px;text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="totals">
    <div><span>Subtotal</span><span>₹${order.subtotal.toLocaleString("en-IN")}</span></div>
    <div><span>Discount ${order.couponCode ? `(${escapeHtml(order.couponCode)})` : ""}</span><span>-₹${order.discountAmount.toLocaleString("en-IN")}</span></div>
    <div><span>Shipping</span><span>₹${order.shippingCharge.toLocaleString("en-IN")}</span></div>
    <div class="grand"><span>Total Payable</span><span>₹${order.totalAmount.toLocaleString("en-IN")}</span></div>
  </div>

  <p style="font-size:11px;color:#6b7280;margin-top:32px;border-top:1px solid #e5e7eb;padding-top:12px;">
    Computer-generated order invoice from ${escapeHtml(settings.businessName)}. Note: Demo/sample catalogue orders are for testing until live merchant configuration is finalized.
  </p>

  <div class="actions">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}


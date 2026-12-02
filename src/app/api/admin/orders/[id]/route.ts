import { NextResponse } from "next/server";
import { z } from "zod";
import Razorpay from "razorpay";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  orderStatus: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "DISPATCHED",
      "DELIVERED",
      "CANCELLED",
      "PLACED",
      "PACKED",
      "SHIPPED",
    ])
    .optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]).optional(),
  trackingNumber: z.string().trim().max(120).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  processRefund: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order update data" }, { status: 400 });
  }

  const existing = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // If processing a Razorpay refund via API
  let nextPaymentStatus = parsed.data.paymentStatus ?? existing.paymentStatus;
  if (parsed.data.processRefund && existing.paymentStatus === "PAID") {
    if (existing.razorpayPaymentId) {
      const keyId = process.env.RAZORPAY_KEY_ID?.trim();
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
      if (!keyId || !keySecret) {
        return NextResponse.json(
          {
            error:
              "Razorpay keys are not configured to execute automated gateway refunds. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET or update payment status manually.",
          },
          { status: 503 }
        );
      }
      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      await razorpay.payments.refund(existing.razorpayPaymentId, {
        amount: Math.round(existing.totalAmount * 100),
      });
    }
    nextPaymentStatus = "REFUNDED";
  }

  const nextOrderStatus = parsed.data.orderStatus ?? existing.orderStatus;
  const shouldRestoreStock =
    existing.orderStatus !== "CANCELLED" &&
    nextOrderStatus === "CANCELLED" &&
    (existing.paymentMethod === "ORDER_REQUEST" ||
      existing.paymentMethod === "COD" ||
      existing.paymentStatus === "PAID");

  const updated = await prisma.$transaction(async (tx) => {
    if (shouldRestoreStock) {
      for (const item of existing.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    return tx.order.update({
      where: { id },
      data: {
        orderStatus: nextOrderStatus,
        paymentStatus: nextPaymentStatus,
        trackingNumber:
          parsed.data.trackingNumber !== undefined
            ? parsed.data.trackingNumber
            : existing.trackingNumber,
        notes: parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
      },
      include: { items: true },
    });
  });

  return NextResponse.json({ order: updated });
}


import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getGuestCartToken, getSessionUser } from "@/lib/auth";

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  clearCart: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay secret key is not configured on the server." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment verification payload." }, { status: 400 });
    }

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature, clearCart } =
      parsed.data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order || order.razorpayOrderId !== razorpay_order_id) {
      return NextResponse.json({ error: "Order reference mismatch." }, { status: 404 });
    }

    // Verify HMAC-SHA256 signature server-side
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuffer = Buffer.from(razorpay_signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    const isValid =
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!isValid) {
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED" },
      });
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ ok: true, order });
    }

    const user = await getSessionUser();
    const guestToken = user ? null : await getGuestCartToken();

    const updatedOrder = await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        const decremented = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (decremented.count === 0) {
          throw new Error(`OUT_OF_STOCK:${item.productName}`);
        }
      }

      if (order.couponCode) {
        await tx.coupon.update({
          where: { code: order.couponCode },
          data: { usageCount: { increment: 1 } },
        });
      }

      const saved = await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAID",
          orderStatus: "CONFIRMED",
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
        },
        include: { items: true },
      });

      if (clearCart && (user || guestToken)) {
        await tx.cartItem.deleteMany({
          where: user ? { userId: user.id } : { guestToken: guestToken! },
        });
      }

      return saved;
    });

    return NextResponse.json({ ok: true, order: updatedOrder });
  } catch (err) {
    console.error("Verify payment error:", err);
    return NextResponse.json({ error: "Payment verification failed." }, { status: 500 });
  }
}


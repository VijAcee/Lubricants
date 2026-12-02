import { NextResponse } from "next/server";
import { z } from "zod";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/catalog";
import { calculateShipping } from "@/lib/format";

const addressObjSchema = z.object({
  fullName: z.string().trim().min(2),
  phone: z.string().trim().min(10).max(15),
  line1: z.string().trim().min(4),
  line2: z.string().trim().optional().or(z.literal("")),
  city: z.string().trim().min(2),
  state: z.string().trim().min(2),
  pinCode: z.string().trim().regex(/^\d{6}$/, "Valid 6-digit PIN code required"),
  gstin: z.string().trim().optional().or(z.literal("")),
});

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name is required"),
  customerEmail: z.string().trim().email("Valid email address is required"),
  customerPhone: z.string().trim().min(10, "Valid 10-digit mobile number is required").max(15),
  shippingAddress: addressObjSchema,
  billingAddress: addressObjSchema,
  paymentMethod: z.enum(["ORDER_REQUEST", "COD", "RAZORPAY", "UPI", "CARD", "NETBANKING"]),
  couponCode: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  directItems: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(500),
      })
    )
    .optional(),
});

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `KL-${y}${m}-${rand}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout form data" },
        { status: 400 }
      );
    }

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        {
          code: "AUTH_REQUIRED",
          error: "Please sign in or create an account to confirm your order.",
        },
        { status: 401 }
      );
    }

    // Load items either from Buy Now directItems or user DB cart
    let requestedItems: { productId: string; quantity: number }[] = [];
    let clearCartAfter = false;

    if (parsed.data.directItems && parsed.data.directItems.length > 0) {
      requestedItems = parsed.data.directItems;
    } else {
      const cartRows = await prisma.cartItem.findMany({
        where: { userId: user.id },
      });
      if (cartRows.length === 0) {
        return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
      }
      requestedItems = cartRows.map((c) => ({
        productId: c.productId,
        quantity: c.quantity,
      }));
      clearCartAfter = true;
    }

    // Fetch live DB products & validate stock
    const productIds = requestedItems.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    let subtotal = 0;

    const orderItemsData: {
      productId: string;
      productName: string;
      productSku: string;
      packSize: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }[] = [];

    for (const reqItem of requestedItems) {
      const prod = productMap.get(reqItem.productId);
      if (!prod) {
        return NextResponse.json(
          { error: "One or more products are no longer available." },
          { status: 400 }
        );
      }
      if (prod.stock < reqItem.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${prod.name}. Available: ${prod.stock}`,
          },
          { status: 400 }
        );
      }
      const unitPrice = prod.discountPrice ?? prod.price;
      const totalPrice = unitPrice * reqItem.quantity;
      subtotal += totalPrice;
      orderItemsData.push({
        productId: prod.id,
        productName: prod.name,
        productSku: prod.sku,
        packSize: prod.packSize,
        quantity: reqItem.quantity,
        unitPrice,
        totalPrice,
      });
    }

    // Coupon computation on server
    let discountAmount = 0;
    let appliedCouponCode: string | null = null;
    if (parsed.data.couponCode) {
      const code = parsed.data.couponCode.toUpperCase();
      const coupon = await prisma.coupon.findUnique({ where: { code } });
      if (!coupon || !coupon.isActive) {
        return NextResponse.json({ error: "Invalid or inactive coupon code." }, { status: 400 });
      }
      if (coupon.expiresAt && coupon.expiresAt < new Date()) {
        return NextResponse.json({ error: "Coupon has expired." }, { status: 400 });
      }
      if (subtotal < coupon.minOrderAmount) {
        return NextResponse.json(
          {
            error: `Coupon ${coupon.code} requires minimum subtotal of ₹${coupon.minOrderAmount}.`,
          },
          { status: 400 }
        );
      }
      discountAmount =
        coupon.discountType === "PERCENT"
          ? (subtotal * coupon.discountValue) / 100
          : coupon.discountValue;
      if (coupon.discountType === "PERCENT" && coupon.maxDiscount) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscount);
      }
      discountAmount = Math.min(Math.round(discountAmount), subtotal);
      appliedCouponCode = coupon.code;
    }

    const settings = await getStoreSettings();
    const shippingCharge = calculateShipping(
      subtotal - discountAmount,
      settings.shippingFlatRate,
      settings.freeShippingThreshold
    );
    const totalAmount = Math.max(1, Math.round(subtotal - discountAmount + shippingCharge));
    const orderNumber = generateOrderNumber();

    const isOnlinePayment =
      parsed.data.paymentMethod !== "ORDER_REQUEST" && parsed.data.paymentMethod !== "COD";

    if (isOnlinePayment) {
      const keyId = process.env.RAZORPAY_KEY_ID?.trim();
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

      if (!keyId || !keySecret) {
        return NextResponse.json(
          {
            code: "RAZORPAY_NOT_CONFIGURED",
            error:
              "Online payment gateway credentials are not configured yet. Please submit your order via Order Request (Confirm on Call/WhatsApp).",
          },
          { status: 503 }
        );
      }

      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

      const rzpOrder = await razorpay.orders.create({
        amount: totalAmount * 100,
        currency: "INR",
        receipt: orderNumber,
        notes: {
          customerName: parsed.data.customerName,
          paymentPreference: parsed.data.paymentMethod,
        },
      });

      const order = await prisma.order.create({
        data: {
          orderNumber,
          userId: user.id,
          customerName: parsed.data.customerName,
          customerEmail: parsed.data.customerEmail,
          customerPhone: parsed.data.customerPhone,
          shippingAddress: JSON.stringify(parsed.data.shippingAddress),
          billingAddress: JSON.stringify(parsed.data.billingAddress),
          state: parsed.data.shippingAddress.state,
          pinCode: parsed.data.shippingAddress.pinCode,
          subtotal,
          discountAmount,
          shippingCharge,
          totalAmount,
          couponCode: appliedCouponCode,
          paymentMethod: parsed.data.paymentMethod,
          paymentStatus: "PENDING",
          orderStatus: "PENDING",
          razorpayOrderId: rzpOrder.id,
          notes: parsed.data.notes || null,
          items: { create: orderItemsData },
        },
        include: { items: true },
      });

      return NextResponse.json({
        ok: true,
        mode: "RAZORPAY",
        keyId,
        razorpayOrderId: rzpOrder.id,
        amountPaise: totalAmount * 100,
        currency: "INR",
        clearCartOnVerify: clearCartAfter,
        order,
      });
    }

    // Order Request / COD Flow: atomic transaction creates Pending order, updates stock, clears cart
    const order = await prisma.$transaction(async (tx) => {
      for (const item of orderItemsData) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new Error(`OUT_OF_STOCK:${item.productName}`);
        }
      }

      if (appliedCouponCode) {
        await tx.coupon.update({
          where: { code: appliedCouponCode },
          data: { usageCount: { increment: 1 } },
        });
      }

      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          customerName: parsed.data.customerName,
          customerEmail: parsed.data.customerEmail,
          customerPhone: parsed.data.customerPhone,
          shippingAddress: JSON.stringify(parsed.data.shippingAddress),
          billingAddress: JSON.stringify(parsed.data.billingAddress),
          state: parsed.data.shippingAddress.state,
          pinCode: parsed.data.shippingAddress.pinCode,
          subtotal,
          discountAmount,
          shippingCharge,
          totalAmount,
          couponCode: appliedCouponCode,
          paymentMethod: parsed.data.paymentMethod,
          paymentStatus: "PENDING",
          orderStatus: "PENDING",
          notes: parsed.data.notes || null,
          items: { create: orderItemsData },
        },
        include: { items: true },
      });

      if (clearCartAfter) {
        await tx.cartItem.deleteMany({
          where: { userId: user.id },
        });
      }

      return createdOrder;
    });

    return NextResponse.json({
      ok: true,
      mode: parsed.data.paymentMethod,
      order,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.startsWith("OUT_OF_STOCK:")) {
      return NextResponse.json(
        { error: `Insufficient stock for ${msg.replace("OUT_OF_STOCK:", "")}.` },
        { status: 400 }
      );
    }
    console.error("Checkout create-order error:", err);
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }
}


import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(request: Request) {
  await ensureSeeded();
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber")?.trim().toUpperCase();
  const contact = searchParams.get("contact")?.trim().toLowerCase();

  if (!orderNumber) {
    return NextResponse.json({ error: "Order number is required." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json(
      { error: "No order found with that order number." },
      { status: 404 }
    );
  }

  const user = await getSessionUser();
  const isOwnerOrAdmin =
    user && (user.role === "ADMIN" || (order.userId && order.userId === user.id));

  if (!isOwnerOrAdmin) {
    if (
      !contact ||
      (order.customerEmail.toLowerCase() !== contact &&
        order.customerPhone.toLowerCase() !== contact)
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide the email address or mobile number used when placing this order.",
        },
        { status: 403 }
      );
    }
  }

  return NextResponse.json({
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      state: order.state,
      pinCode: order.pinCode,
      subtotal: order.subtotal,
      discountAmount: order.discountAmount,
      shippingCharge: order.shippingCharge,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      trackingNumber: order.trackingNumber,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items,
    },
  });
}


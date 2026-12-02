import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      orders: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          totalAmount: true,
          orderStatus: true,
          paymentStatus: true,
          createdAt: true,
          items: {
            select: {
              id: true,
              productName: true,
              quantity: true,
              totalPrice: true,
            },
          },
        },
      },
      addresses: {
        select: {
          city: true,
          state: true,
        },
        take: 1,
      },
    },
  });

  const formatted = customers.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    createdAt: c.createdAt,
    location: c.addresses[0] ? `${c.addresses[0].city}, ${c.addresses[0].state}` : "—",
    orderCount: c.orders.length,
    totalSpend: c.orders
      .filter((o) => o.orderStatus !== "CANCELLED")
      .reduce((sum, o) => sum + o.totalAmount, 0),
    orders: c.orders,
  }));

  return NextResponse.json({ customers: formatted });
}

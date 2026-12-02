import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return NextResponse.json({ orders });
}


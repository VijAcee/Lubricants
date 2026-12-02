import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const couponSchema = z.object({
  code: z.string().trim().min(2).max(24),
  description: z.string().trim().min(3),
  discountType: z.enum(["PERCENT", "FLAT"]),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().min(0).default(0),
  maxDiscount: z.number().positive().nullable().optional(),
  isActive: z.boolean().default(true),
  expiresAt: z.string().nullable().optional(),
});

export async function GET() {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const body = await request.json();
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid coupon data" },
      { status: 400 }
    );
  }

  const code = parsed.data.code.toUpperCase();
  const existing = await prisma.coupon.findUnique({ where: { code } });
  if (existing) {
    return NextResponse.json({ error: "Coupon code already exists." }, { status: 409 });
  }

  const coupon = await prisma.coupon.create({
    data: {
      code,
      description: parsed.data.description,
      discountType: parsed.data.discountType,
      discountValue: parsed.data.discountValue,
      minOrderAmount: parsed.data.minOrderAmount,
      maxDiscount: parsed.data.maxDiscount ?? null,
      isActive: parsed.data.isActive,
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
    },
  });

  return NextResponse.json({ coupon }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "Coupon ID required" }, { status: 400 });

  const coupon = await prisma.coupon.update({
    where: { id: String(body.id) },
    data: { isActive: Boolean(body.isActive) },
  });

  return NextResponse.json({ coupon });
}

export async function DELETE(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Coupon ID required" }, { status: 400 });

  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}


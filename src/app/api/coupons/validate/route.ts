import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  code: z.string().trim().min(1),
  subtotal: z.number().min(0),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });
  }

  const code = parsed.data.code.toUpperCase();
  const coupon = await prisma.coupon.findUnique({ where: { code } });

  if (!coupon || !coupon.isActive) {
    return NextResponse.json({ error: "Invalid or inactive coupon code." }, { status: 404 });
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
  }

  if (parsed.data.subtotal < coupon.minOrderAmount) {
    return NextResponse.json(
      {
        error: `Minimum order of ₹${coupon.minOrderAmount.toLocaleString("en-IN")} required for ${coupon.code}.`,
      },
      { status: 400 }
    );
  }

  let discountAmount = 0;
  if (coupon.discountType === "PERCENT") {
    discountAmount = (parsed.data.subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
      discountAmount = coupon.maxDiscount;
    }
  } else {
    discountAmount = coupon.discountValue;
  }

  discountAmount = Math.min(Math.round(discountAmount), parsed.data.subtotal);

  return NextResponse.json({
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
    },
  });
}


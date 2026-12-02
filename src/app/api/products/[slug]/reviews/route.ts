import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  comment: z.string().trim().min(5, "Review must be at least 5 characters").max(1000),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to submit a product review." },
      { status: 401 }
    );
  }

  const { slug } = await context.params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review" },
      { status: 400 }
    );
  }

  // Check if user has a non-cancelled order containing this product
  const purchased = await prisma.orderItem.findFirst({
    where: {
      productId: product.id,
      order: {
        userId: user.id,
        orderStatus: { not: "CANCELLED" },
      },
    },
  });

  const review = await prisma.review.create({
    data: {
      productId: product.id,
      userId: user.id,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      isVerifiedPurchase: Boolean(purchased),
    },
    include: {
      user: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ review }, { status: 201 });
}


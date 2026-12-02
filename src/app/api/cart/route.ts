import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  getGuestCartToken,
  getOrCreateGuestCartToken,
  getSessionUser,
} from "@/lib/auth";
import { serializeProduct, getStoreSettings } from "@/lib/catalog";
import { calculateShipping } from "@/lib/format";

async function fetchCartForOwner(userId: string | null, guestToken: string | null) {
  if (!userId && !guestToken) return [];

  const items = await prisma.cartItem.findMany({
    where: userId ? { userId } : { guestToken: guestToken! },
    include: {
      product: {
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          reviews: { select: { rating: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    product: serializeProduct(item.product),
  }));
}

export async function GET() {
  const user = await getSessionUser();
  const guestToken = user ? null : await getGuestCartToken();
  const items = await fetchCartForOwner(user?.id ?? null, guestToken);
  const settings = await getStoreSettings();

  const subtotal = items.reduce(
    (sum, item) => sum + (item.product.discountPrice ?? item.product.price) * item.quantity,
    0
  );
  const shippingCharge = calculateShipping(
    subtotal,
    settings.shippingFlatRate,
    settings.freeShippingThreshold
  );

  return NextResponse.json({
    items,
    subtotal,
    shippingCharge,
    freeShippingThreshold: settings.freeShippingThreshold,
  });
}

const addCartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(500).default(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = addCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: parsed.data.productId },
    });
    if (!product || !product.isActive) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    if (product.stock <= 0) {
      return NextResponse.json({ error: "Product is currently out of stock." }, { status: 400 });
    }

    const user = await getSessionUser();
    const guestToken = user ? null : await getOrCreateGuestCartToken();

    if (user) {
      const existing = await prisma.cartItem.findUnique({
        where: { userId_productId: { userId: user.id, productId: product.id } },
      });
      const nextQty = (existing?.quantity ?? 0) + parsed.data.quantity;
      if (nextQty > product.stock) {
        return NextResponse.json(
          { error: `Only ${product.stock} unit(s) available in stock.` },
          { status: 400 }
        );
      }

      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: nextQty },
        });
      } else {
        await prisma.cartItem.create({
          data: { userId: user.id, productId: product.id, quantity: nextQty },
        });
      }
    } else if (guestToken) {
      const existing = await prisma.cartItem.findUnique({
        where: { guestToken_productId: { guestToken, productId: product.id } },
      });
      const nextQty = (existing?.quantity ?? 0) + parsed.data.quantity;
      if (nextQty > product.stock) {
        return NextResponse.json(
          { error: `Only ${product.stock} unit(s) available in stock.` },
          { status: 400 }
        );
      }

      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: nextQty },
        });
      } else {
        await prisma.cartItem.create({
          data: { guestToken, productId: product.id, quantity: nextQty },
        });
      }
    }

    return GET();
  } catch (err) {
    console.error("Add to cart error:", err);
    return NextResponse.json({ error: "Failed to update cart." }, { status: 500 });
  }
}

const patchCartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(0).max(500),
});

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = patchCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }

    const user = await getSessionUser();
    const guestToken = user ? null : await getGuestCartToken();
    if (!user && !guestToken) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    if (parsed.data.quantity === 0) {
      await prisma.cartItem.deleteMany({
        where: user
          ? { userId: user.id, productId: parsed.data.productId }
          : { guestToken: guestToken!, productId: parsed.data.productId },
      });
      return GET();
    }

    const product = await prisma.product.findUnique({
      where: { id: parsed.data.productId },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    if (parsed.data.quantity > product.stock) {
      return NextResponse.json(
        { error: `Only ${product.stock} unit(s) available in stock.` },
        { status: 400 }
      );
    }

    await prisma.cartItem.updateMany({
      where: user
        ? { userId: user.id, productId: parsed.data.productId }
        : { guestToken: guestToken!, productId: parsed.data.productId },
      data: { quantity: parsed.data.quantity },
    });

    return GET();
  } catch {
    return NextResponse.json({ error: "Failed to update cart." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  const guestToken = user ? null : await getGuestCartToken();
  if (!user && !guestToken) return GET();

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  if (productId) {
    await prisma.cartItem.deleteMany({
      where: user
        ? { userId: user.id, productId }
        : { guestToken: guestToken!, productId },
    });
  } else {
    await prisma.cartItem.deleteMany({
      where: user ? { userId: user.id } : { guestToken: guestToken! },
    });
  }

  return GET();
}


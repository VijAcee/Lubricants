import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/catalog";

const updateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  sku: z.string().trim().min(2).optional(),
  shortDescription: z.string().trim().min(5).optional(),
  description: z.string().trim().min(10).optional(),
  price: z.number().positive().optional(),
  discountPrice: z.number().positive().nullable().optional(),
  stock: z.number().int().min(0).optional(),
  viscosityGrade: z.string().trim().min(1).optional(),
  packSize: z.string().trim().min(1).optional(),
  categoryId: z.string().min(1).optional(),
  brandId: z.string().min(1).optional(),
  images: z.array(z.string().min(1)).optional(),
  imageAlts: z.array(z.string()).optional(),
  specifications: z.record(z.string(), z.string()).optional(),
  isBestSeller: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isSample: z.boolean().optional(),
  isActive: z.boolean().optional(),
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
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update fields" },
      { status: 400 }
    );
  }

  const data: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.images) {
    data.images = JSON.stringify(parsed.data.images);
  }
  if (parsed.data.imageAlts) {
    data.imageAlts = JSON.stringify(parsed.data.imageAlts);
  }
  if (parsed.data.specifications) {
    data.specifications = JSON.stringify(parsed.data.specifications);
  }

  const updated = await prisma.product.update({
    where: { id },
    data,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true } },
    },
  });

  return NextResponse.json({ product: serializeProduct(updated) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const orderRefs = await prisma.orderItem.count({ where: { productId: id } });
  if (orderRefs > 0) {
    // Archive instead of hard-deleting products linked to historical orders
    await prisma.product.update({
      where: { id },
      data: { isActive: false, stock: 0 },
    });
    return NextResponse.json({
      ok: true,
      archived: true,
      message: "Product archived because it has existing order history.",
    });
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}


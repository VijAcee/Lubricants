import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/catalog";

const productSchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).optional(),
  sku: z.string().trim().min(2),
  shortDescription: z.string().trim().min(5),
  description: z.string().trim().min(10),
  price: z.number().positive(),
  discountPrice: z.number().positive().nullable().optional(),
  stock: z.number().int().min(0),
  viscosityGrade: z.string().trim().min(1),
  packSize: z.string().trim().min(1),
  categoryId: z.string().min(1),
  brandId: z.string().min(1),
  images: z.array(z.string().min(1)).default([]),
  imageAlts: z.array(z.string()).default([]),
  specifications: z.record(z.string(), z.string()),
  isBestSeller: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isSample: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true } },
      reviews: { select: { rating: true } },
    },
  });

  return NextResponse.json({ products: products.map(serializeProduct) });
}

export async function POST(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product fields" },
        { status: 400 }
      );
    }

    const baseSlug = parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.name);
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const existingSku = await prisma.product.findUnique({ where: { sku: parsed.data.sku } });
    if (existingSku) {
      return NextResponse.json({ error: "A product with this SKU already exists." }, { status: 409 });
    }

    const created = await prisma.product.create({
      data: {
        name: parsed.data.name,
        slug: finalSlug,
        sku: parsed.data.sku,
        shortDescription: parsed.data.shortDescription,
        description: parsed.data.description,
        price: parsed.data.price,
        discountPrice: parsed.data.discountPrice ?? null,
        stock: parsed.data.stock,
        viscosityGrade: parsed.data.viscosityGrade,
        packSize: parsed.data.packSize,
        categoryId: parsed.data.categoryId,
        brandId: parsed.data.brandId,
        images: JSON.stringify(parsed.data.images),
        imageAlts: JSON.stringify(parsed.data.imageAlts),
        specifications: JSON.stringify(parsed.data.specifications),
        isBestSeller: parsed.data.isBestSeller ?? false,
        isNewArrival: parsed.data.isNewArrival ?? true,
        isFeatured: parsed.data.isFeatured ?? false,
        isSample: parsed.data.isSample ?? false,
        isActive: parsed.data.isActive ?? true,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
      },
    });

    return NextResponse.json({ product: serializeProduct(created) }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}


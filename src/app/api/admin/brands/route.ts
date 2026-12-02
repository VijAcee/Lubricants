import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2),
  description: z.string().trim().min(5),
  logoUrl: z.string().trim().optional().or(z.literal("")),
  isFeatured: z.boolean().default(true),
});

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function GET() {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ brands });
}

export async function POST(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid brand data" }, { status: 400 });
  }

  const brand = await prisma.brand.create({
    data: {
      name: parsed.data.name,
      slug: slugify(parsed.data.name),
      description: parsed.data.description,
      logoUrl: parsed.data.logoUrl || null,
      isFeatured: parsed.data.isFeatured,
    },
  });
  return NextResponse.json({ brand }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Brand ID required" }, { status: 400 });
  }

  const brand = await prisma.brand.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      logoUrl: parsed.data.logoUrl || null,
      isFeatured: parsed.data.isFeatured,
    },
  });
  return NextResponse.json({ brand });
}

export async function DELETE(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const count = await prisma.product.count({ where: { brandId: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: "Cannot delete brand linked to existing products." },
      { status: 400 }
    );
  }

  await prisma.brand.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}


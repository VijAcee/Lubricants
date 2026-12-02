import { NextResponse } from "next/server";
import { z } from "zod";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/catalog";

const settingsSchema = z.object({
  businessName: z.string().trim().min(2),
  tagline: z.string().trim().min(2),
  heroTitle: z.string().trim().min(2).optional(),
  heroSubtitle: z.string().trim().min(5).optional(),
  address: z.string().trim().min(5),
  whatsappNumber: z.string().trim().max(20).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  email: z.string().trim().max(100).optional().or(z.literal("")),
  gstin: z.string().trim().max(25).optional().or(z.literal("")),
  openingHours: z.string().trim().min(3),
  shippingFlatRate: z.number().min(0),
  freeShippingThreshold: z.number().min(0),
  announcementText: z.string().trim().min(3),
});

export async function GET() {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;
  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const body = await request.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings data" },
      { status: 400 }
    );
  }

  const settings = await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: parsed.data,
    create: { id: "default", ...parsed.data },
  });

  return NextResponse.json({ settings });
}


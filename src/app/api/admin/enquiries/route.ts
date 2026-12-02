import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const [enquiries, subscribers] = await Promise.all([
    prisma.enquiry.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({ enquiries, subscribers });
}

export async function PATCH(request: Request) {
  const { errorResponse } = await guardAdmin();
  if (errorResponse) return errorResponse;

  const body = await request.json();
  if (!body.id || !["NEW", "IN_PROGRESS", "RESOLVED"].includes(body.status)) {
    return NextResponse.json({ error: "Valid enquiry ID and status required" }, { status: 400 });
  }

  const enquiry = await prisma.enquiry.update({
    where: { id: String(body.id) },
    data: { status: body.status },
  });

  return NextResponse.json({ enquiry });
}


import { NextResponse } from "next/server";
import { requireAdmin } from "./auth";

export async function guardAdmin() {
  try {
    const admin = await requireAdmin();
    return { admin, errorResponse: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") {
      return {
        admin: null,
        errorResponse: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
      };
    }
    return {
      admin: null,
      errorResponse: NextResponse.json({ error: "Admin access required." }, { status: 403 }),
    };
  }
}


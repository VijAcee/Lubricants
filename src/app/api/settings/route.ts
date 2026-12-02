import { NextResponse } from "next/server";
import { getStoreSettings } from "@/lib/catalog";

export async function GET() {
  const settings = await getStoreSettings();
  const razorpayConfigured = Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.RAZORPAY_KEY_ID.trim() !== "" &&
      process.env.RAZORPAY_KEY_SECRET.trim() !== ""
  );

  return NextResponse.json({
    settings,
    razorpayConfigured,
  });
}


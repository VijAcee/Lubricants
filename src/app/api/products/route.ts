import { NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const minPriceRaw = searchParams.get("minPrice");
  const maxPriceRaw = searchParams.get("maxPrice");

  const products = await getProducts({
    category: searchParams.get("category") || undefined,
    brand: searchParams.get("brand") || undefined,
    search: searchParams.get("search") || undefined,
    minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
    maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    inStock: searchParams.get("inStock") === "true",
    viscosity: searchParams.get("viscosity") || undefined,
    packSize: searchParams.get("packSize") || undefined,
    sort: searchParams.get("sort") || undefined,
    bestSeller: searchParams.get("bestSeller") === "true" ? true : undefined,
    newArrival: searchParams.get("newArrival") === "true" ? true : undefined,
  });

  return NextResponse.json({ products });
}


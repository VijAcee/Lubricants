import type { MetadataRoute } from "next";
import { STATIC_PRODUCTS } from "@/lib/catalog";
import { EXPANDED_PRODUCT_CATEGORIES } from "@/lib/business-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://kaushallubricants.in";
  const staticRoutes = [
    "",
    "/shop",
    "/categories",
    "/brands",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
    "/shipping-and-return-policy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const categoryRoutes = EXPANDED_PRODUCT_CATEGORIES.map((c) => ({
    url: `${baseUrl}/categories/${c.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const productRoutes = STATIC_PRODUCTS.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}

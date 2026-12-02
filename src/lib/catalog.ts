import { prisma } from "./prisma";
import { ensureSeeded } from "./seed";
import { safeJsonParse } from "./format";

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  viscosityGrade: string;
  packSize: string;
  specifications: Record<string, string>;
  images: string[];
  imageAlts: string[];
  isBestSeller: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  isSample: boolean;
  isActive: boolean;
  categoryId: string;
  brandId: string;
  category: { id: string; name: string; slug: string };
  brand: { id: string; name: string; slug: string };
  avgRating: number;
  reviewCount: number;
}

export function serializeProduct(
  p: {
    id: string;
    name: string;
    slug: string;
    sku: string;
    shortDescription: string;
    description: string;
    price: number;
    discountPrice: number | null;
    stock: number;
    viscosityGrade: string;
    packSize: string;
    specifications: string;
    images: string;
    imageAlts?: string;
    isBestSeller: boolean;
    isNewArrival: boolean;
    isFeatured: boolean;
    isSample: boolean;
    isActive: boolean;
    categoryId: string;
    brandId: string;
    category: { id: string; name: string; slug: string };
    brand: { id: string; name: string; slug: string };
    reviews?: { rating: number }[];
  }
): ProductDTO {
  const reviews = p.reviews ?? [];
  const avgRating =
    reviews.length > 0
      ? Number(
          (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        )
      : 0;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    shortDescription: p.shortDescription,
    description: p.description,
    price: p.price,
    discountPrice: p.discountPrice,
    stock: p.stock,
    viscosityGrade: p.viscosityGrade,
    packSize: p.packSize,
    specifications: safeJsonParse<Record<string, string>>(p.specifications, {}),
    images: safeJsonParse<string[]>(p.images, []),
    imageAlts: safeJsonParse<string[]>(p.imageAlts, []),
    isBestSeller: p.isBestSeller,
    isNewArrival: p.isNewArrival,
    isFeatured: p.isFeatured,
    isSample: p.isSample,
    isActive: p.isActive,
    categoryId: p.categoryId,
    brandId: p.brandId,
    category: p.category,
    brand: p.brand,
    avgRating,
    reviewCount: reviews.length,
  };
}

export async function getStoreSettings() {
  await ensureSeeded();
  const setting = await prisma.storeSetting.findUnique({ where: { id: "default" } });
  return (
    setting ?? {
      id: "default",
      businessName: "Kaushal Lubricants",
      tagline: "Your Trusted Partner for Automotive & Industrial Lubricants",
      heroTitle: "Your Trusted Partner for Automotive & Industrial Lubricants",
      heroSubtitle:
        "Supplying genuine lubricants from leading global brands for two-wheelers, cars, commercial vehicles, agricultural equipment, and industrial machinery since the mid-1990s.",
      address:
        "36/1 & 36/29, Abhishek Complex, GIDC Vadsar Road, Near Bank of Baroda, Makarpura GIDC, Vadodara, Gujarat, India",
      whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
      phone: "",
      email: "",
      gstin: "",
      openingHours:
        "Monday–Saturday: ~8:30 AM – 7:00 PM / 7:30 PM | Sunday: ~8:30 AM / 9:00 AM – 12:30 PM",
      shippingFlatRate: 250,
      freeShippingThreshold: 10000,
      announcementText:
        "Kaushal Lubricants (Kaushal Associates) • Makarpura GIDC, Vadodara • Est. Mid-1990s • Sample Catalogue Preview",
      updatedAt: new Date(),
    }
  );
}

export async function getCategories() {
  await ensureSeeded();
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
  });
}

export async function getBrands() {
  await ensureSeeded();
  return prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
  });
}

export interface ProductQueryParams {
  category?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  viscosity?: string;
  packSize?: string;
  sort?: string;
  bestSeller?: boolean;
  newArrival?: boolean;
  featured?: boolean;
  limit?: number;
}

const CATEGORY_SLUG_ALIASES: Record<string, string> = {
  "industrial-lubricants": "hydraulic-industrial-fluids",
  "hydraulic-oils": "hydraulic-industrial-fluids",
  "compressor-oils": "hydraulic-industrial-fluids",
  "gear-oils": "gear-transmission-oils",
  "transmission-oils": "gear-transmission-oils",
  "automotive-lubricants": "engine-oils",
  "industrial-greases": "automotive-industrial-greases",
  "coolant-specialty-fluids": "coolants-specialty-products",
  "other-lubrication-products": "coolants-specialty-products",
};

export function resolveCategorySlug(slug?: string): string | undefined {
  if (!slug) return undefined;
  return CATEGORY_SLUG_ALIASES[slug] ?? slug;
}

export async function getProducts(filters: ProductQueryParams = {}): Promise<ProductDTO[]> {
  await ensureSeeded();

  const where: Record<string, unknown> = { isActive: true };

  if (filters.category) {
    where.category = { slug: resolveCategorySlug(filters.category) };
  }
  if (filters.brand) {
    where.brand = { slug: filters.brand };
  }
  if (filters.inStock) {
    where.stock = { gt: 0 };
  }
  if (filters.viscosity) {
    where.viscosityGrade = filters.viscosity;
  }
  if (filters.packSize) {
    where.packSize = filters.packSize;
  }
  if (filters.bestSeller) {
    where.isBestSeller = true;
  }
  if (filters.newArrival) {
    where.isNewArrival = true;
  }
  if (filters.featured) {
    where.isFeatured = true;
  }
  if (filters.search) {
    const q = filters.search.trim();
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { sku: { contains: q } },
        { shortDescription: { contains: q } },
        { viscosityGrade: { contains: q } },
        { packSize: { contains: q } },
        { specifications: { contains: q } },
      ];
    }
  }

  let orderBy: Record<string, string> = { createdAt: "desc" };
  if (filters.sort === "price_asc") orderBy = { price: "asc" };
  else if (filters.sort === "price_desc") orderBy = { price: "desc" };
  else if (filters.sort === "name_asc") orderBy = { name: "asc" };
  else if (filters.sort === "best_selling") orderBy = { isBestSeller: "desc" };

  const raw = await prisma.product.findMany({
    where,
    orderBy,
    take: filters.limit,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true } },
      reviews: { select: { rating: true } },
    },
  });

  let mapped = raw.map(serializeProduct);

  if (filters.minPrice !== undefined) {
    mapped = mapped.filter((p) => (p.discountPrice ?? p.price) >= filters.minPrice!);
  }
  if (filters.maxPrice !== undefined) {
    mapped = mapped.filter((p) => (p.discountPrice ?? p.price) <= filters.maxPrice!);
  }
  if (filters.sort === "price_asc") {
    mapped.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
  } else if (filters.sort === "price_desc") {
    mapped.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
  }

  return mapped;
}

export async function getProductBySlug(slug: string) {
  await ensureSeeded();
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true } },
      reviews: {
        include: {
          user: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) return null;

  const relatedRaw = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: product.id },
      OR: [{ categoryId: product.categoryId }, { brandId: product.brandId }],
    },
    take: 4,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true } },
      reviews: { select: { rating: true } },
    },
  });

  return {
    product: serializeProduct(product),
    reviews: product.reviews,
    related: relatedRaw.map(serializeProduct),
  };
}


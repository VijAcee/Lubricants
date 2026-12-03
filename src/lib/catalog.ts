import { BRAND_PORTFOLIO, EXPANDED_PRODUCT_CATEGORIES } from "./business-data";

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

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  _count: { products: number };
}

export interface BrandRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  _count: { products: number };
}

const CATEGORY_ALIASES: Record<string, string> = {
  "engine-oils": "engine-oils",
  "automotive-lubricants": "engine-oils",
  "automotive-industrial-greases": "automotive-industrial-greases",
  "industrial-greases": "automotive-industrial-greases",
  "gear-transmission-oils": "gear-transmission-oils",
  "gear-oils": "gear-transmission-oils",
  "transmission-oils": "gear-transmission-oils",
  "hydraulic-industrial-fluids": "hydraulic-industrial-fluids",
  "industrial-lubricants": "hydraulic-industrial-fluids",
  "hydraulic-oils": "hydraulic-industrial-fluids",
  "compressor-oils": "hydraulic-industrial-fluids",
  "coolants-specialty-products": "coolants-specialty-products",
  "coolant-specialty-fluids": "coolants-specialty-products",
  "other-lubrication-products": "coolants-specialty-products",
};

export function resolveCategorySlug(slug?: string | null): string | undefined {
  if (!slug) return undefined;
  return CATEGORY_ALIASES[slug] ?? slug;
}

const RAW_CATEGORIES = EXPANDED_PRODUCT_CATEGORIES.map((c, idx) => ({
  id: `cat-${idx + 1}`,
  name: c.name,
  slug: c.slug,
  description: c.description,
  imageUrl: c.imageUrl,
}));

const RAW_BRANDS = BRAND_PORTFOLIO.map((b, idx) => ({
  id: `brand-${idx + 1}`,
  name: b.name,
  slug: b.slug,
  description: b.description,
}));

function buildProduct(
  idx: number,
  input: {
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
    categorySlug: string;
    brandSlug: string;
    images: string[];
    imageAlts: string[];
    specifications: Record<string, string>;
    isBestSeller: boolean;
    isNewArrival: boolean;
    isFeatured: boolean;
  },
): ProductDTO {
  const cat = RAW_CATEGORIES.find((c) => c.slug === input.categorySlug) ?? RAW_CATEGORIES[0];
  const brand = RAW_BRANDS.find((b) => b.slug === input.brandSlug) ?? RAW_BRANDS[0];
  return {
    id: `prod-${idx + 1}`,
    name: input.name,
    slug: input.slug,
    sku: input.sku,
    shortDescription: input.shortDescription,
    description: input.description,
    price: input.price,
    discountPrice: input.discountPrice,
    stock: input.stock,
    viscosityGrade: input.viscosityGrade,
    packSize: input.packSize,
    specifications: input.specifications,
    images: input.images,
    imageAlts: input.imageAlts,
    isBestSeller: input.isBestSeller,
    isNewArrival: input.isNewArrival,
    isFeatured: input.isFeatured,
    isSample: false,
    isActive: true,
    categoryId: cat.id,
    brandId: brand.id,
    category: { id: cat.id, name: cat.name, slug: cat.slug },
    brand: { id: brand.id, name: brand.name, slug: brand.slug },
    avgRating: 5,
    reviewCount: 0,
  };
}

export const STATIC_PRODUCTS: ProductDTO[] = [
  buildProduct(0, {
    name: "Castrol CRB Turbomax Heavy-Duty Diesel Engine Oil",
    slug: "castrol-crb-turbomax-diesel-engine-oil",
    sku: "KL-ENG-CRB",
    shortDescription:
      "Heavy-duty diesel engine oil for commercial trucks, buses, tractors, and fleet operations.",
    description:
      "Genuine Castrol CRB Turbomax commercial heavy-duty diesel engine oil supplied by Kaushal Associates, G.I.D.C. Makarpura, Vadodara. Contact +91 93740 08322 for current retail & bulk barrel rates.",
    price: 6850,
    discountPrice: 6150,
    stock: 20,
    viscosityGrade: "15W-40 CI-4+",
    packSize: "5L / 20L / 210L Drum",
    categorySlug: "engine-oils",
    brandSlug: "castrol",
    images: ["/images/official/castrol-crb-banner.jpg"],
    imageAlts: ["Castrol CRB Turbomax commercial heavy-duty diesel engine oil"],
    specifications: {
      Category: "Commercial Diesel Engine Oil",
      Brand: "Castrol",
      Supply: "Retail Packs & 210L Barrels",
    },
    isBestSeller: true,
    isNewArrival: false,
    isFeatured: true,
  }),
  buildProduct(1, {
    name: "Castrol GTX 5W-30 Passenger Car Engine Oil",
    slug: "castrol-gtx-5w30-car-engine-oil",
    sku: "KL-CAR-GTX",
    shortDescription:
      "Synthetic-technology petrol & diesel passenger car engine oil for superior sludge protection.",
    description:
      "Genuine Castrol GTX 5W-30 passenger car motor oil stocked in sealed manufacturer packaging at Kaushal Associates, Vadodara.",
    price: 2250,
    discountPrice: 1990,
    stock: 25,
    viscosityGrade: "5W-30",
    packSize: "4 Litre",
    categorySlug: "engine-oils",
    brandSlug: "castrol",
    images: ["/images/official/castrol-gtx.jpg", "/images/official/castrol-edge-banner.jpg"],
    imageAlts: [
      "Castrol GTX 5W-30 4L petrol and diesel car engine oil",
      "Castrol EDGE synthetic passenger car engine oil range",
    ],
    specifications: {
      Application: "Passenger Cars (Petrol / Diesel)",
      Brand: "Castrol",
      Grade: "SAE 5W-30",
    },
    isBestSeller: true,
    isNewArrival: true,
    isFeatured: true,
  }),
  buildProduct(2, {
    name: "Shell Advance AX7 4T 10W-40 Motorcycle Oil",
    slug: "shell-advance-ax7-two-wheeler-oil",
    sku: "KL-2W-SHELL",
    shortDescription:
      "Semi-synthetic 4-stroke motorcycle & two-wheeler engine oil with Active Cleansing Technology.",
    description:
      "Genuine Shell Advance AX7 4T 10W-40 two-wheeler engine oil available for workshops and individual riders in Vadodara.",
    price: 490,
    discountPrice: 440,
    stock: 40,
    viscosityGrade: "10W-40 4T",
    packSize: "1 Litre",
    categorySlug: "engine-oils",
    brandSlug: "shell",
    images: ["/images/official/shell-advance-ax7.jpg"],
    imageAlts: ["Shell Advance AX7 4T 10W-40 1L motorcycle engine oil bottle"],
    specifications: {
      Application: "Two-Wheelers (Motorcycle & Scooter)",
      Brand: "Shell",
      Grade: "10W-40 4T",
    },
    isBestSeller: true,
    isNewArrival: true,
    isFeatured: true,
  }),
  buildProduct(3, {
    name: "HP Racer 10W-30 4-Stroke Motorcycle Engine Oil",
    slug: "hp-racer-10w30-two-wheeler-oil",
    sku: "KL-2W-HP",
    shortDescription:
      "Reliable 4-stroke motorcycle & scooter oil engineered for smooth clutch & city riding.",
    description:
      "Genuine HP Racer 10W-30 two-wheeler engine oil supplied by Kaushal Associates, Makarpura GIDC.",
    price: 420,
    discountPrice: 380,
    stock: 35,
    viscosityGrade: "10W-30 4T",
    packSize: "900 mL / 1 Litre",
    categorySlug: "engine-oils",
    brandSlug: "hp-lubricants",
    images: ["/images/official/hp-racer-10w30.png"],
    imageAlts: ["HP Racer 10W-30 900mL 4-stroke motorcycle engine oil"],
    specifications: {
      Application: "Two-Wheelers (4-Stroke Motorcycle)",
      Brand: "HP Lubricants",
      Grade: "10W-30 4T",
    },
    isBestSeller: false,
    isNewArrival: true,
    isFeatured: true,
  }),
  buildProduct(4, {
    name: "HP Milcy Turbo 15W-40 Diesel Engine Oil",
    slug: "hp-milcy-turbo-15w40-diesel",
    sku: "KL-ENG-HPMILCY",
    shortDescription:
      "Commercial heavy-duty diesel engine oil for trucks, buses, gensets, and agricultural tractors.",
    description:
      "Genuine HP Milcy Turbo 15W-40 and HP Milcy Power drum range stocked for fleet and industrial buyers.",
    price: 1950,
    discountPrice: 1790,
    stock: 18,
    viscosityGrade: "15W-40",
    packSize: "5 Litre / 210L Drum",
    categorySlug: "engine-oils",
    brandSlug: "hp-lubricants",
    images: ["/images/official/hp-milcy-turbo-5l.jpg", "/images/official/hp-milcy-power.png"],
    imageAlts: [
      "HP Milcy Turbo 15W-40 5L diesel engine oil can",
      "HP Milcy Power 210L steel oil drum",
    ],
    specifications: {
      Application: "Commercial & Tractor Diesel Engines",
      Brand: "HP Lubricants",
      Availability: "Buckets & 210L Drums",
    },
    isBestSeller: true,
    isNewArrival: false,
    isFeatured: true,
  }),
  buildProduct(5, {
    name: "Veedol Synthglide 0W-16 Passenger Car Oil",
    slug: "veedol-synthglide-car-oil",
    sku: "KL-CAR-VEEDOL",
    shortDescription:
      "Synthetic petrol & CNG passenger car engine oil formulated for fuel economy and wear control.",
    description:
      "Genuine Veedol Synthglide passenger car oil and Swiftpower 4T motorcycle range stocked at Kaushal Associates.",
    price: 2350,
    discountPrice: 2150,
    stock: 20,
    viscosityGrade: "0W-16",
    packSize: "3.5 Litre",
    categorySlug: "engine-oils",
    brandSlug: "veedol",
    images: ["/images/official/veedol-synthglide.jpg", "/images/official/veedol-swiftpower.jpg"],
    imageAlts: [
      "Veedol Synthglide 0W-16 3.5L synthetic car engine oil",
      "Veedol Swiftpower 10W-50 1L motorcycle engine oil",
    ],
    specifications: {
      Application: "Petrol / CNG Passenger Cars",
      Brand: "Veedol",
      Grade: "SAE 0W-16",
    },
    isBestSeller: false,
    isNewArrival: true,
    isFeatured: false,
  }),
  buildProduct(6, {
    name: "Shell Helix Ultra Synthetic Passenger Car Engine Oil",
    slug: "shell-helix-ultra-car-engine-oil",
    sku: "KL-CAR-HELIX",
    shortDescription:
      "PurePlus synthetic motor oil for modern petrol, diesel, and CNG passenger cars.",
    description:
      "Genuine Shell Helix Ultra synthetic and multigrade engine oils for workshops and vehicle owners.",
    price: 2650,
    discountPrice: 2350,
    stock: 25,
    viscosityGrade: "5W-40 Synthetic",
    packSize: "4 Litre",
    categorySlug: "engine-oils",
    brandSlug: "shell",
    images: ["/images/official/shell-helix-ultra.jpg"],
    imageAlts: ["Shell Helix Ultra synthetic motor oil bottle"],
    specifications: {
      Application: "Passenger Cars (Petrol / Diesel / CNG)",
      Brand: "Shell",
      Grade: "5W-40 Full Synthetic",
    },
    isBestSeller: false,
    isNewArrival: false,
    isFeatured: false,
  }),
  buildProduct(7, {
    name: "SKF LGMT 2 General Purpose Bearing Grease",
    slug: "skf-lgmt2-bearing-grease",
    sku: "KL-GRS-SKF",
    shortDescription:
      "Lithium soap automotive & industrial bearing grease (1kg, 5kg, 18kg) for pumps, motors & hubs.",
    description:
      "Genuine SKF LGMT 2 general-purpose industrial and automotive bearing grease supplied in tins and pails.",
    price: 7400,
    discountPrice: 6900,
    stock: 12,
    viscosityGrade: "NLGI 2 (LGMT 2)",
    packSize: "1 kg / 5 kg / 18 kg",
    categorySlug: "automotive-industrial-greases",
    brandSlug: "skf",
    images: ["/images/official/skf-lgmt2.png", "/images/official/skf-lgmt2-can.png"],
    imageAlts: [
      "SKF LGMT 2 general purpose bearing grease 18kg pail, 5kg pail, and 1kg tin",
      "SKF LGMT 2/1 1kg bearing grease can",
    ],
    specifications: {
      Application: "Industrial & Automotive Bearings",
      Brand: "SKF",
      NLGI: "Grade 2",
    },
    isBestSeller: true,
    isNewArrival: true,
    isFeatured: true,
  }),
  buildProduct(8, {
    name: "Castrol Spheerol / AP3 Multipurpose Grease",
    slug: "castrol-spheerol-ap3-grease",
    sku: "KL-GRS-SPHEEROL",
    shortDescription:
      "AP3 Multipurpose Grease and Castrol Spheerol industrial & automotive bearing grease.",
    description:
      "High-drop-point AP3 multipurpose and industrial bearing greases for plant equipment and heavy vehicles.",
    price: 5800,
    discountPrice: 5250,
    stock: 15,
    viscosityGrade: "AP3 / NLGI 3",
    packSize: "5 kg / 18 kg / 180 kg",
    categorySlug: "automotive-industrial-greases",
    brandSlug: "castrol",
    images: ["/images/official/castrol-spheerol-ap3.png"],
    imageAlts: ["Castrol Spheerol Essential AP3 Heavy-Duty Grease 20 kg bucket"],
    specifications: {
      Type: "Automotive & Industrial Grease",
      Brand: "Castrol",
      NLGI: "AP3 / NLGI 3",
    },
    isBestSeller: false,
    isNewArrival: false,
    isFeatured: false,
  }),
  buildProduct(9, {
    name: "Servo / HP Hydraulic Oil ISO VG 68",
    slug: "hydraulic-oil-iso-68-industrial",
    sku: "KL-HYD-ISO68",
    shortDescription:
      "Anti-wear HLP hydraulic oil ISO VG 68 for CNC machines, injection molding & hydraulic presses.",
    description:
      "High-VI anti-wear Hydraulic Oil ISO 68 supplied in 20L buckets and 210L drums across Makarpura GIDC, Vadodara.",
    price: 4200,
    discountPrice: 3850,
    stock: 30,
    viscosityGrade: "ISO VG 68",
    packSize: "20 Litre / 210L Barrel",
    categorySlug: "hydraulic-industrial-fluids",
    brandSlug: "servo-indianoil",
    images: ["/images/official/servo-system-68.png", "/images/official/hp-enklo-68.png"],
    imageAlts: [
      "IndianOil Servo System 68 ISO VG 68 Anti-Wear Hydraulic Oil",
      "HP Enklo 68 anti-wear hydraulic oil",
    ],
    specifications: {
      Viscosity: "ISO VG 68",
      Brand: "Servo (IndianOil) / HP",
      Packaging: "20L Pail & 210L Barrel",
    },
    isBestSeller: false,
    isNewArrival: true,
    isFeatured: true,
  }),
  buildProduct(10, {
    name: "Industrial Gear & Heavy Machinery Oil ISO 320",
    slug: "industrial-machinery-oil-iso-320",
    sku: "KL-IND-ISO320",
    shortDescription:
      "ISO 320 extreme-pressure industrial gear and enclosed factory machinery lubricant.",
    description:
      "Heavy-duty ISO 320 industrial gear & circulating lubricant for steel mills, extrusion gearboxes, and manufacturing machinery.",
    price: 5200,
    discountPrice: 4790,
    stock: 16,
    viscosityGrade: "ISO VG 320",
    packSize: "20 Litre / 210L Barrel",
    categorySlug: "hydraulic-industrial-fluids",
    brandSlug: "mobil",
    images: ["/images/official/mobilgear-600-xp-320.jpg", "/images/official/mobilgear-600-xp-320-drum.png"],
    imageAlts: [
      "Mobil Mobilgear 600 XP 320 Extra High Performance Gear Oil 20L pail",
      "Mobil Mobilgear 600 XP 320 208L industrial drum",
    ],
    specifications: {
      Viscosity: "ISO VG 320",
      Brand: "Mobil / Servo / HP",
      Application: "Industrial Gearboxes & Presses",
    },
    isBestSeller: false,
    isNewArrival: false,
    isFeatured: false,
  }),
  buildProduct(11, {
    name: "MAK Metal Working & Soluble Cutting Oil",
    slug: "mak-metalworking-cutting-oil",
    sku: "KL-CUT-MAK",
    shortDescription:
      "Water-soluble & neat CNC metalworking cutting oils for turning, milling, and grinding.",
    description:
      "Formulated for Makarpura GIDC CNC shops and fabrication plants requiring clean tool cooling and rust protection.",
    price: 4950,
    discountPrice: 4550,
    stock: 22,
    viscosityGrade: "Soluble Cutting Fluid",
    packSize: "20 Litre / 210L Barrel",
    categorySlug: "hydraulic-industrial-fluids",
    brandSlug: "mak",
    images: ["/images/official/mak-sherol-b.png"],
    imageAlts: ["MAK Sherol B Water-Soluble Cutting Oil 20L container"],
    specifications: {
      Application: "CNC Turning, VMC Milling & Grinding",
      Brand: "MAK Lubricants",
    },
    isBestSeller: false,
    isNewArrival: true,
    isFeatured: false,
  }),
  buildProduct(12, {
    name: "HP Parthan EP / Heavy-Duty Automotive & Industrial Gear Oil",
    slug: "hp-heavy-duty-gear-oil",
    sku: "KL-GEAR-HP",
    shortDescription:
      "High-load EP gear lubricants for commercial axles, tractors, and enclosed industrial drives.",
    description:
      "Extreme-pressure automotive and industrial gear oils protecting hypoid gears and transmissions under heavy shock loads.",
    price: 4600,
    discountPrice: 4190,
    stock: 18,
    viscosityGrade: "80W-90 / EP 320",
    packSize: "20 Litre / 210L Drum",
    categorySlug: "gear-transmission-oils",
    brandSlug: "hp-lubricants",
    images: ["/images/official/hp-parthan-ep.png", "/images/generic/gear-oil-pail.jpg"],
    imageAlts: [
      "HP Parthan EP industrial gear oil",
      "Heavy-duty gear oil pail with precision gears",
    ],
    specifications: {
      Category: "Gear & Transmission Oil",
      Brand: "HP Lubricants",
    },
    isBestSeller: false,
    isNewArrival: false,
    isFeatured: false,
  }),
  buildProduct(13, {
    name: "Castrol / Gulf Automotive Transmission & Axle Fluid",
    slug: "automotive-transmission-axle-fluid",
    sku: "KL-TRN-CASTROL",
    shortDescription:
      "Automatic transmission fluids (ATF) and manual gearbox lubricants for cars and commercial fleets.",
    description:
      "Smooth-shifting transmission and differential lubricants stocked across leading OEM specifications.",
    price: 2150,
    discountPrice: 1950,
    stock: 24,
    viscosityGrade: "ATF / 85W-140",
    packSize: "1 Litre / 5 Litre / 20L",
    categorySlug: "gear-transmission-oils",
    brandSlug: "gulf",
    images: ["/images/official/castrol-transmax.jpg", "/images/official/veedol-trac-gear.jpg"],
    imageAlts: [
      "Castrol Transmax automatic transmission fluid",
      "Veedol commercial gear & transmission oil",
    ],
    specifications: {
      Category: "Transmission & Differential Oil",
      Brand: "Gulf / Castrol / Veedol",
    },
    isBestSeller: false,
    isNewArrival: false,
    isFeatured: false,
  }),
  buildProduct(14, {
    name: "Veedol / HP Engine Radiator Coolant Concentrate",
    slug: "engine-radiator-coolant-concentrate",
    sku: "KL-CLN-COOLANT",
    shortDescription:
      "Anti-boil, anti-corrosion engine coolant for passenger vehicles, trucks, and industrial DG sets.",
    description:
      "Long-life organic and standard engine radiator coolants preventing overheating and scale buildup.",
    price: 1250,
    discountPrice: 1090,
    stock: 35,
    viscosityGrade: "Concentrate / 1:3 Mix",
    packSize: "1 Litre / 5 Litre / 20L",
    categorySlug: "coolants-specialty-products",
    brandSlug: "veedol",
    images: ["/images/official/veedol-coolant.jpg", "/images/official/hp-koolgard.jpg"],
    imageAlts: ["Veedol radiator engine coolant", "HP Koolgard radiator coolant"],
    specifications: {
      Category: "Engine Coolants",
      Brand: "Veedol / HP Lubricants",
    },
    isBestSeller: false,
    isNewArrival: true,
    isFeatured: false,
  }),
  buildProduct(15, {
    name: "Diesel Exhaust Fluid (DEF / AdBlue) — Commercial Fleet",
    slug: "diesel-exhaust-fluid-def-adblue",
    sku: "KL-DEF-FLEET",
    shortDescription:
      "ISO 22241 certified Diesel Exhaust Fluid (DEF / AdBlue) for BS-IV / BS-VI trucks and buses.",
    description:
      "High-purity urea solution stocked in 10L/20L buckets and drums for commercial transport operators.",
    price: 1150,
    discountPrice: 990,
    stock: 50,
    viscosityGrade: "AUS 32 / ISO 22241",
    packSize: "10 Litre / 20 Litre / 210L",
    categorySlug: "coolants-specialty-products",
    brandSlug: "servo-indianoil",
    images: ["/images/official/gulf-adblue-def.webp", "/images/generic/specialty-fluid-cans.jpg"],
    imageAlts: ["Commercial Diesel Exhaust Fluid (DEF / AdBlue) containers"],
    specifications: {
      Application: "BS-VI Commercial SCR Systems",
      Brand: "Servo / Gulf / Castrol",
    },
    isBestSeller: false,
    isNewArrival: false,
    isFeatured: false,
  }),
];

export function getCategories(): CategoryRecord[] {
  const counts = new Map<string, number>();
  for (const p of STATIC_PRODUCTS) {
    counts.set(p.category.slug, (counts.get(p.category.slug) ?? 0) + 1);
  }
  return RAW_CATEGORIES.map((c) => ({
    ...c,
    _count: { products: counts.get(c.slug) ?? 0 },
  }));
}

export function getBrands(): BrandRecord[] {
  const counts = new Map<string, number>();
  for (const p of STATIC_PRODUCTS) {
    counts.set(p.brand.slug, (counts.get(p.brand.slug) ?? 0) + 1);
  }
  return RAW_BRANDS.map((b) => ({
    ...b,
    _count: { products: counts.get(b.slug) ?? 0 },
  }));
}

export function getProducts(options: {
  category?: string;
  brand?: string;
  search?: string;
  bestSeller?: boolean;
  newArrival?: boolean;
  limit?: number;
} = {}): ProductDTO[] {
  let list = [...STATIC_PRODUCTS];

  if (options.category) {
    const resolved = resolveCategorySlug(options.category);
    list = list.filter((p) => p.category.slug === resolved);
  }
  if (options.brand) {
    list = list.filter((p) => p.brand.slug === options.brand);
  }
  if (options.bestSeller) {
    list = list.filter((p) => p.isBestSeller);
  }
  if (options.newArrival) {
    list = list.filter((p) => p.isNewArrival);
  }
  if (options.search) {
    const q = options.search.toLowerCase();
    list = list.filter((p) =>
      `${p.name} ${p.sku} ${p.shortDescription} ${p.viscosityGrade} ${p.brand.name} ${p.category.name}`
        .toLowerCase()
        .includes(q),
    );
  }
  if (options.limit && options.limit > 0) {
    list = list.slice(0, options.limit);
  }

  return list;
}

export function getProductBySlug(slug: string): {
  product: ProductDTO;
  related: ProductDTO[];
} | null {
  const product = STATIC_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return null;

  const related = STATIC_PRODUCTS.filter(
    (p) => p.slug !== slug && (p.categoryId === product.categoryId || p.brandId === product.brandId),
  ).slice(0, 4);

  return { product, related };
}

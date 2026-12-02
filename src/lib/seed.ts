import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { BRAND_PORTFOLIO, BUSINESS_INFO } from "./business-data";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const [castrolBrand, setting, prodCount, emptyImgProdCount, emptyImgCatCount] = await Promise.all([
      prisma.brand.findUnique({ where: { slug: "castrol" } }),
      prisma.storeSetting.findUnique({ where: { id: "default" } }),
      prisma.product.count(),
      prisma.product.count({
        where: { images: "[]" },
      }),
      prisma.category.count({
        where: { imageUrl: "" },
      }),
    ]);

    const hasUpdatedBusinessInfo =
      Boolean(setting?.address.includes("Abhishek Complex")) &&
      Boolean(castrolBrand) &&
      prodCount >= 1 &&
      emptyImgProdCount === 0 &&
      emptyImgCatCount === 0;

    if (hasUpdatedBusinessInfo) return;

    await runSeed();
  })().finally(() => {
    seedPromise = null;
  });

  return seedPromise;
}

export async function runSeed(): Promise<void> {
  // 1. Store Settings (verified business details + Makarpura GIDC address)
  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {
      businessName: BUSINESS_INFO.name,
      tagline: "Your Trusted Partner for Automotive & Industrial Lubricants",
      address: BUSINESS_INFO.address,
      openingHours: BUSINESS_INFO.openingHoursDisplay,
      announcementText:
        "Kaushal Lubricants (Kaushal Associates) • Makarpura GIDC, Vadodara • Est. Mid-1990s • Sample Catalogue Preview",
    },
    create: {
      id: "default",
      businessName: BUSINESS_INFO.name,
      tagline: "Your Trusted Partner for Automotive & Industrial Lubricants",
      address: BUSINESS_INFO.address,
      whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
      phone: "",
      email: "",
      gstin: "",
      openingHours: BUSINESS_INFO.openingHoursDisplay,
      shippingFlatRate: 250,
      freeShippingThreshold: 10000,
      announcementText:
        "Kaushal Lubricants (Kaushal Associates) • Makarpura GIDC, Vadodara • Est. Mid-1990s • Sample Catalogue Preview",
    },
  });

  // 2. Seed Admin & Sample Customer Accounts (configured via environment variables; never exposed in frontend code)
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@kaushal-demo.local").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@Kaushal2026";
  const adminHash = await bcrypt.hash(adminPassword, 10);
  const customerHash = await bcrypt.hash("Customer@2026", 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Kaushal Store Admin",
      email: adminEmail,
      phone: "",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  const demoCustomer = await prisma.user.upsert({
    where: { email: "customer@kaushal-demo.local" },
    update: {},
    create: {
      name: "Sample Industrial Buyer",
      email: "customer@kaushal-demo.local",
      phone: "",
      passwordHash: customerHash,
      role: "CUSTOMER",
    },
  });

  // 3. Expanded 5 Core Categories (plus compatible slug aliases handled in catalog.ts)
  const categoryData = [
    {
      name: "Engine Oils",
      slug: "engine-oils",
      description:
        "Synthetic engine oils, multigrade engine oils, 4-stroke bike/scooter oils, diesel engine oils, petrol engine oils, and gas/CNG engine oils.",
      imageUrl: "/images/official/castrol-gtx.jpg",
      sortOrder: 1,
    },
    {
      name: "Automotive and Industrial Greases",
      slug: "automotive-industrial-greases",
      description:
        "AP3 Multipurpose Grease, Castrol Spheerol, automotive greases, industrial greases, and long-life synthetic bearing greases.",
      imageUrl: "/images/official/skf-lgmt2.png",
      sortOrder: 2,
    },
    {
      name: "Gear and Transmission Oils",
      slug: "gear-transmission-oils",
      description:
        "Automotive gear oils, heavy-duty commercial gear oils, enclosed industrial gear oils, and transmission fluids.",
      imageUrl: "/images/generic/gear-oil-pail.jpg",
      sortOrder: 3,
    },
    {
      name: "Hydraulic and Industrial Fluids",
      slug: "hydraulic-industrial-fluids",
      description:
        "Hydraulic Oil ISO 68, Hydraulic Oil ISO 320, cutting oils, compressor fluids, and factory machinery lubricants.",
      imageUrl: "/images/generic/hydraulic-drum-pail.jpg",
      sortOrder: 4,
    },
    {
      name: "Coolants and Specialty Products",
      slug: "coolants-specialty-products",
      description:
        "Omega Coolant, heavy-duty engine coolants, Diesel Exhaust Fluid (DEF), and specialty lubrication products.",
      imageUrl: "/images/generic/specialty-fluid-cans.jpg",
      sortOrder: 5,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoryData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap[cat.slug] = created.id;
  }

  // 4. Verified Brand Portfolio (9 brands)
  const brandMap: Record<string, string> = {};
  for (const b of BRAND_PORTFOLIO) {
    const created = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: {
        name: b.name,
        description: b.description,
        isFeatured: true,
      },
      create: {
        name: b.name,
        slug: b.slug,
        description: b.description,
        isFeatured: true,
      },
    });
    brandMap[b.slug] = created.id;
  }

  // Reassign any legacy products from older category/brand slugs before cleaning old rows
  const brandRedirect: Record<string, string> = {
    "kaushal-pro": brandMap["castrol"],
    "apexlub-industrial": brandMap["shell"],
    "vanguard-petro": brandMap["servo-indianoil"],
    "titanflow-synthetics": brandMap["mobil"],
    "indusshield-fluids": brandMap["mak"],
    "makarpura-heavyduty": brandMap["hp-lubricants"],
  };

  for (const [oldSlug, newBrandId] of Object.entries(brandRedirect)) {
    const oldBrand = await prisma.brand.findUnique({ where: { slug: oldSlug } });
    if (oldBrand) {
      await prisma.product.updateMany({
        where: { brandId: oldBrand.id },
        data: { brandId: newBrandId },
      });
      await prisma.brand.delete({ where: { id: oldBrand.id } });
    }
  }

  const categoryRedirect: Record<string, string> = {
    "industrial-lubricants": categoryMap["hydraulic-industrial-fluids"],
    "hydraulic-oils": categoryMap["hydraulic-industrial-fluids"],
    "compressor-oils": categoryMap["hydraulic-industrial-fluids"],
    "gear-oils": categoryMap["gear-transmission-oils"],
    "transmission-oils": categoryMap["gear-transmission-oils"],
    "automotive-lubricants": categoryMap["engine-oils"],
    "industrial-greases": categoryMap["automotive-industrial-greases"],
    "coolant-specialty-fluids": categoryMap["coolants-specialty-products"],
    "other-lubrication-products": categoryMap["coolants-specialty-products"],
  };

  for (const [oldSlug, newCatId] of Object.entries(categoryRedirect)) {
    const oldCat = await prisma.category.findUnique({ where: { slug: oldSlug } });
    if (oldCat) {
      await prisma.product.updateMany({
        where: { categoryId: oldCat.id },
        data: { categoryId: newCatId },
      });
      await prisma.category.delete({ where: { id: oldCat.id } });
    }
  }

  // 5. Sample Catalogue Products (only verified matching official photos or empty [] -> "Product image coming soon")
  const sampleProducts = [
    {
      name: "Sample: Castrol CRB Turbomax Heavy-Duty Diesel Engine Oil",
      slug: "sample-castrol-crb-diesel-engine-oil",
      sku: "KL-DEMO-ENG-CRB",
      shortDescription:
        "Sample listing for Castrol CRB Turbomax commercial truck, bus, and tractor diesel engine oil.",
      description:
        "Sample demo catalogue entry for Castrol CRB Turbomax commercial heavy-duty diesel engine oil stocked by Kaushal Lubricants / Kaushal Associates. Update pack size, price, and stock via Admin.",
      price: 6850,
      discountPrice: 6150,
      stock: 20,
      viscosityGrade: "Multigrade (Demo)",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "engine-oils",
      brandSlug: "castrol",
      images: ["/images/official/castrol-crb-banner.jpg"],
      imageAlts: ["Castrol CRB Turbomax 5L commercial heavy-duty diesel engine oil"],
      specifications: {
        "Category": "Commercial Diesel Engine Oil",
        "Brand": "Castrol",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
    },
    {
      name: "Sample: Castrol GTX 5W-30 Passenger Car Engine Oil",
      slug: "sample-castrol-gtx-car-engine-oil",
      sku: "KL-DEMO-CAR-GTX",
      shortDescription:
        "Sample listing for Castrol GTX 5W-30 synthetic technology petrol & diesel passenger car engine oil.",
      description:
        "Sample demo catalogue entry for Castrol GTX 5W-30 passenger car motor oil. Update verified pack size, pricing, and live stock in Admin.",
      price: 2250,
      discountPrice: 1990,
      stock: 25,
      viscosityGrade: "5W-30",
      packSize: "4 Litre (Sample)",
      categorySlug: "engine-oils",
      brandSlug: "castrol",
      images: ["/images/official/castrol-gtx.jpg", "/images/official/castrol-edge-banner.jpg"],
      imageAlts: [
        "Castrol GTX 5W-30 4L petrol and diesel car engine oil",
        "Castrol EDGE synthetic passenger car engine oil range",
      ],
      specifications: {
        "Application": "Passenger Cars (Petrol / Diesel)",
        "Brand": "Castrol",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: true,
      isNewArrival: true,
      isFeatured: true,
    },
    {
      name: "Sample: Shell Advance AX7 4T 10W-40 Motorcycle Oil",
      slug: "sample-shell-advance-two-wheeler-oil",
      sku: "KL-DEMO-2W-SHELL",
      shortDescription:
        "Sample listing for Shell Advance AX7 10W-40 4-stroke motorcycle & two-wheeler engine oil.",
      description:
        "Sample demo catalogue entry for Shell Advance AX7 4T 10W-40 motorcycle engine oil. Update pack volume, price, and stock via Admin.",
      price: 490,
      discountPrice: 440,
      stock: 40,
      viscosityGrade: "10W-40 4T",
      packSize: "1 Litre (Sample)",
      categorySlug: "engine-oils",
      brandSlug: "shell",
      images: ["/images/official/shell-advance-ax7.jpg"],
      imageAlts: ["Shell Advance AX7 4T 10W-40 1L motorcycle engine oil bottle"],
      specifications: {
        "Application": "Two-Wheelers (Motorcycle & Scooter)",
        "Brand": "Shell",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: true,
      isNewArrival: true,
      isFeatured: true,
    },
    {
      name: "Sample: HP Racer 10W-30 4-Stroke Motorcycle Engine Oil",
      slug: "sample-hp-racer-two-wheeler-oil",
      sku: "KL-DEMO-2W-HP",
      shortDescription:
        "Sample listing for HP Racer 10W-30 4-stroke motorcycle & scooter oil.",
      description:
        "Sample demo catalogue entry for HP Racer 10W-30 two-wheeler engine oil. Replace placeholder price and stock in Admin.",
      price: 420,
      discountPrice: 380,
      stock: 35,
      viscosityGrade: "10W-30 4T",
      packSize: "900 mL (Sample)",
      categorySlug: "engine-oils",
      brandSlug: "hp-lubricants",
      images: ["/images/official/hp-racer-10w30.png"],
      imageAlts: ["HP Racer 10W-30 900mL 4-stroke motorcycle engine oil"],
      specifications: {
        "Application": "Two-Wheelers (4-Stroke Motorcycle)",
        "Brand": "HP Lubricants",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: true,
      isFeatured: true,
    },
    {
      name: "Sample: HP Milcy Turbo 15W-40 Diesel Engine Oil",
      slug: "sample-hp-milcy-turbo-diesel",
      sku: "KL-DEMO-ENG-HPMILCY",
      shortDescription:
        "Sample listing for HP Milcy Turbo 15W-40 commercial heavy-duty diesel engine oil.",
      description:
        "Sample demo catalogue entry for HP Milcy Turbo 15W-40 diesel engine oil and HP Milcy Power drum range.",
      price: 1950,
      discountPrice: 1790,
      stock: 18,
      viscosityGrade: "15W-40",
      packSize: "5 Litre / 210L Drum (Sample)",
      categorySlug: "engine-oils",
      brandSlug: "hp-lubricants",
      images: ["/images/official/hp-milcy-turbo-5l.jpg", "/images/official/hp-milcy-power.png"],
      imageAlts: [
        "HP Milcy Turbo 15W-40 5L diesel engine oil can",
        "HP Milcy Power 210L steel oil drum",
      ],
      specifications: {
        "Application": "Commercial & Tractor Diesel Engines",
        "Brand": "HP Lubricants",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: true,
      isNewArrival: false,
      isFeatured: true,
    },
    {
      name: "Sample: Veedol Synthglide 0W-16 Passenger Car Oil",
      slug: "sample-veedol-synthglide-car-oil",
      sku: "KL-DEMO-CAR-VEEDOL",
      shortDescription:
        "Sample listing for Veedol Synthglide 0W-16 synthetic petrol/CNG car engine oil & Swiftpower 4T.",
      description:
        "Sample demo catalogue entry for Veedol Synthglide synthetic passenger car engine oil.",
      price: 2350,
      discountPrice: 2150,
      stock: 20,
      viscosityGrade: "0W-16",
      packSize: "3.5 Litre (Sample)",
      categorySlug: "engine-oils",
      brandSlug: "veedol",
      images: ["/images/official/veedol-synthglide.jpg", "/images/official/veedol-swiftpower.jpg"],
      imageAlts: [
        "Veedol Synthglide 0W-16 3.5L synthetic car engine oil",
        "Veedol Swiftpower 10W-50 1L motorcycle engine oil",
      ],
      specifications: {
        "Application": "Petrol / CNG Passenger Cars",
        "Brand": "Veedol",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: true,
      isFeatured: false,
    },
    {
      name: "Sample: Shell Helix Synthetic Passenger Car Engine Oil",
      slug: "sample-shell-helix-car-engine-oil",
      sku: "KL-DEMO-CAR-HELIX",
      shortDescription:
        "Sample listing for Shell Helix synthetic petrol, diesel, and CNG/gas passenger car motor oil.",
      description:
        "Sample demo catalogue entry representing Shell Helix passenger car synthetic and multigrade engine oils. Upload authentic variant photo in Admin.",
      price: 2650,
      discountPrice: 2350,
      stock: 25,
      viscosityGrade: "Synthetic (Demo)",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "engine-oils",
      brandSlug: "shell",
      images: ["/images/generic/engine-oil-container.jpg"],
      imageAlts: ["Generic passenger car synthetic motor oil container (representative packaging)"],
      specifications: {
        "Application": "Passenger Cars (Petrol / Diesel / CNG)",
        "Brand": "Shell",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false,
    },
    {
      name: "Sample: SKF LGMT 2 General Purpose Bearing Grease",
      slug: "sample-skf-synthetic-bearing-grease",
      sku: "KL-DEMO-GRS-SKF",
      shortDescription:
        "Sample listing for SKF LGMT 2 industrial & automotive bearing grease (1kg, 5kg, 18kg).",
      description:
        "Sample demo catalogue entry for SKF LGMT 2 general-purpose industrial and automotive bearing grease.",
      price: 7400,
      discountPrice: 6900,
      stock: 12,
      viscosityGrade: "NLGI 2 (LGMT 2)",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "automotive-industrial-greases",
      brandSlug: "skf",
      images: ["/images/official/skf-lgmt2.png", "/images/official/skf-lgmt2-can.png"],
      imageAlts: [
        "SKF LGMT 2 general purpose bearing grease 18kg pail, 5kg pail, and 1kg tin",
        "SKF LGMT 2/1 1kg bearing grease can",
      ],
      specifications: {
        "Application": "Industrial & Automotive Bearings",
        "Brand": "SKF",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: true,
      isNewArrival: true,
      isFeatured: true,
    },
    {
      name: "Sample: Castrol Spheerol / AP3 Multipurpose Grease",
      slug: "sample-castrol-spheerol-ap3-grease",
      sku: "KL-DEMO-GRS-SPHEEROL",
      shortDescription:
        "Sample listing for AP3 Multipurpose Grease and Castrol Spheerol automotive & industrial grease.",
      description:
        "Sample demo catalogue entry representing AP3 Multipurpose Grease and Castrol Spheerol automotive & industrial greases. Upload authentic bucket photo in Admin.",
      price: 5800,
      discountPrice: 5250,
      stock: 15,
      viscosityGrade: "AP3 / NLGI (Demo)",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "automotive-industrial-greases",
      brandSlug: "castrol",
      images: ["/images/generic/grease-bucket-bearing.jpg"],
      imageAlts: ["Generic multipurpose automotive and industrial grease pail with roller bearing"],
      specifications: {
        "Type": "Automotive & Industrial Grease",
        "Brand": "Castrol",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false,
    },
    {
      name: "Sample: Hydraulic Oil ISO 68 (Industrial Supply)",
      slug: "sample-hydraulic-oil-iso-68",
      sku: "KL-DEMO-HYD-ISO68",
      shortDescription:
        "Sample listing for Hydraulic Oil ISO 68 for presses, CNC machines, and industrial units.",
      description:
        "Sample demo catalogue entry representing Hydraulic Oil ISO 68 available in wholesale and retail quantities from Makarpura GIDC, Vadodara. Upload authentic photo in Admin.",
      price: 4200,
      discountPrice: 3850,
      stock: 30,
      viscosityGrade: "ISO 68",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "hydraulic-industrial-fluids",
      brandSlug: "servo-indianoil",
      images: ["/images/generic/hydraulic-drum-pail.jpg"],
      imageAlts: ["Generic 210L hydraulic oil drum and 20L industrial pail (representative packaging)"],
      specifications: {
        "Viscosity": "ISO 68",
        "Brand": "Servo (IndianOil)",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false,
    },
    {
      name: "Sample: Industrial Fluid ISO 320 / Heavy Machinery Oil",
      slug: "sample-hydraulic-industrial-iso-320",
      sku: "KL-DEMO-IND-ISO320",
      shortDescription:
        "Sample listing for ISO 320 heavy-duty industrial machinery & hydraulic/gear fluid.",
      description:
        "Sample demo catalogue entry representing ISO 320 heavy-duty industrial lubrication oils for manufacturing machinery. Upload authentic photo in Admin.",
      price: 5200,
      discountPrice: 4790,
      stock: 16,
      viscosityGrade: "ISO 320",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "hydraulic-industrial-fluids",
      brandSlug: "mobil",
      images: ["/images/generic/industrial-drum-gauge.jpg"],
      imageAlts: ["Generic 20L industrial machinery oil drum with pressure gauge and valve"],
      specifications: {
        "Viscosity": "ISO 320",
        "Brand": "Mobil",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false,
    },
    {
      name: "Sample: Metalworking Cutting Oil & Industrial Fluid",
      slug: "sample-mak-cutting-oil-industrial",
      sku: "KL-DEMO-CUT-MAK",
      shortDescription:
        "Sample listing for CNC machining cutting oils and workshop industrial fluids.",
      description:
        "Sample demo catalogue entry representing cutting oils and factory machinery fluids supplied to Makarpura GIDC workshops.",
      price: 4950,
      discountPrice: 4550,
      stock: 22,
      viscosityGrade: "Cutting Fluid (Demo)",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "hydraulic-industrial-fluids",
      brandSlug: "mak",
      images: ["/images/generic/specialty-fluid-cans.jpg"],
      imageAlts: ["Generic 20L and 5L industrial cutting fluid containers (representative packaging)"],
      specifications: {
        "Application": "CNC & Factory Metalworking",
        "Brand": "MAK",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false,
    },
    {
      name: "Sample: Heavy-Duty Automotive & Industrial Gear Oil",
      slug: "sample-hp-heavy-duty-gear-oil",
      sku: "KL-DEMO-GEAR-HP",
      shortDescription:
        "Sample listing for commercial vehicle, tractor, and industrial gearbox oils.",
      description:
        "Sample demo catalogue entry representing automotive, heavy-duty, and industrial gear & transmission oils.",
      price: 4600,
      discountPrice: 4190,
      stock: 18,
      viscosityGrade: "Gear Grade (Demo)",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "gear-transmission-oils",
      brandSlug: "hp-lubricants",
      images: ["/images/generic/gear-oil-pail.jpg"],
      imageAlts: ["Generic 20L heavy-duty industrial and automotive gear oil pail with precision gears"],
      specifications: {
        "Category": "Gear & Transmission Oil",
        "Brand": "HP Lubricants",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false,
    },
    {
      name: "Sample: Gulf Automotive Transmission & Axle Fluid",
      slug: "sample-gulf-transmission-fluid",
      sku: "KL-DEMO-TRN-GULF",
      shortDescription:
        "Sample listing for transmission oils and commercial axle gear lubricants.",
      description:
        "Sample demo catalogue entry representing automotive and commercial transmission oils.",
      price: 2150,
      discountPrice: 1950,
      stock: 24,
      viscosityGrade: "Transmission (Demo)",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "gear-transmission-oils",
      brandSlug: "gulf",
      images: ["/images/generic/gear-oil-pail.jpg"],
      imageAlts: ["Generic transmission and axle gear oil pail with gears (representative packaging)"],
      specifications: {
        "Category": "Transmission Oil",
        "Brand": "Gulf",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false,
    },
    {
      name: "Sample: Omega Coolant & Engine Radiator Coolant",
      slug: "sample-omega-coolant-specialty",
      sku: "KL-DEMO-CLN-OMEGA",
      shortDescription:
        "Sample listing for Omega Coolant and heavy-duty automotive/industrial engine coolants.",
      description:
        "Sample demo catalogue entry representing Omega Coolant and engine coolants for passenger cars, trucks, and industrial generators.",
      price: 1250,
      discountPrice: 1090,
      stock: 35,
      viscosityGrade: "Coolant (Demo)",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "coolants-specialty-products",
      brandSlug: "veedol",
      images: ["/images/generic/specialty-fluid-cans.jpg"],
      imageAlts: ["Generic 20L and 5L engine coolant containers (representative packaging)"],
      specifications: {
        "Category": "Coolants & Specialty Products",
        "Reference": "Omega Coolant / Engine Coolant",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false,
    },
    {
      name: "Sample: Diesel Exhaust Fluid (DEF) — Commercial Fleet",
      slug: "sample-diesel-exhaust-fluid-def",
      sku: "KL-DEMO-DEF-FLEET",
      shortDescription:
        "Sample listing for Diesel Exhaust Fluid (DEF) including Tata Motors Diesel Fluid ranges.",
      description:
        "Sample demo catalogue entry representing Diesel Exhaust Fluid (DEF) for BS-IV / BS-VI commercial trucks and buses.",
      price: 1150,
      discountPrice: 990,
      stock: 50,
      viscosityGrade: "DEF Solution (Demo)",
      packSize: "Sample Pack (Update in Admin)",
      categorySlug: "coolants-specialty-products",
      brandSlug: "servo-indianoil",
      images: ["/images/generic/specialty-fluid-cans.jpg"],
      imageAlts: ["Generic commercial Diesel Exhaust Fluid (DEF) containers (representative packaging)"],
      specifications: {
        "Application": "Commercial Diesel Exhaust Systems (DEF)",
        "Brand": "Servo (IndianOil)",
        "Catalogue Notice": "Sample Demo Entry — Verify specs & pricing with Kaushal Lubricants",
      },
      isBestSeller: false,
      isNewArrival: false,
      isFeatured: false,
    },
  ];

  // Remove old legacy sample slugs if present (when no order items reference them)
  const legacySlugs = [
    "sample-diesel-engine-oil-15w40-20l",
    "sample-hydraulic-oil-aw68-210l",
    "sample-hydraulic-oil-aw46-20l",
    "sample-industrial-gear-oil-vg320-20l",
    "sample-automotive-gear-oil-85w140-5l",
    "sample-lithium-complex-ep2-grease-18kg",
    "sample-synthetic-compressor-oil-vg46-20l",
    "sample-cutting-fluid-semi-synthetic-20l",
    "sample-heavy-duty-coolant-5l",
    "sample-atf-dexron-iii-5l",
    "sample-utto-transmission-oil-20l",
    "sample-slideway-oil-vg68-20l",
    "sample-spindle-oil-vg10-20l",
    "sample-synthetic-5w30-engine-oil-4l",
    "sample-heat-transfer-oil-210l",
  ];
  for (const oldSlug of legacySlugs) {
    const existing = await prisma.product.findUnique({ where: { slug: oldSlug } });
    if (existing) {
      const refs = await prisma.orderItem.count({ where: { productId: existing.id } });
      if (refs === 0) {
        await prisma.product.delete({ where: { id: existing.id } });
      } else {
        await prisma.product.update({
          where: { id: existing.id },
          data: { isActive: false },
        });
      }
    }
  }

  for (const prod of sampleProducts) {
    const { categorySlug, brandSlug, images, imageAlts, specifications, ...rest } = prod;
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        ...rest,
        images: JSON.stringify(images),
        imageAlts: JSON.stringify(imageAlts),
        specifications: JSON.stringify(specifications),
        isSample: true,
        isActive: true,
        categoryId: categoryMap[categorySlug],
        brandId: brandMap[brandSlug],
      },
      create: {
        ...rest,
        images: JSON.stringify(images),
        imageAlts: JSON.stringify(imageAlts),
        specifications: JSON.stringify(specifications),
        isSample: true,
        isActive: true,
        categoryId: categoryMap[categorySlug],
        brandId: brandMap[brandSlug],
      },
    });
  }

  // 6. Sample Coupons
  await prisma.coupon.upsert({
    where: { code: "SAMPLE10" },
    update: {},
    create: {
      code: "SAMPLE10",
      description: "Sample 10% preview discount (up to ₹2,000) for testing cart & checkout",
      discountType: "PERCENT",
      discountValue: 10,
      minOrderAmount: 2000,
      maxDiscount: 2000,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "BULK500" },
    update: {},
    create: {
      code: "BULK500",
      description: "Sample ₹500 flat discount on industrial orders above ₹15,000",
      discountType: "FLAT",
      discountValue: 500,
      minOrderAmount: 15000,
      isActive: true,
    },
  });

  // 7. Sample Order for demo customer (without fake reviews!)
  const firstProd = await prisma.product.findFirst({ where: { isActive: true } });
  if (firstProd) {
    const existingOrder = await prisma.order.findUnique({
      where: { orderNumber: "KL-DEMO-1001" },
    });
    if (!existingOrder) {
      await prisma.order.create({
        data: {
          orderNumber: "KL-DEMO-1001",
          userId: demoCustomer.id,
          customerName: "Sample Industrial Buyer",
          customerEmail: "customer@kaushal-demo.local",
          customerPhone: "0000000000",
          shippingAddress: JSON.stringify({
            fullName: "Sample Industrial Buyer",
            phone: "0000000000",
            line1: "Sample Unit, Makarpura GIDC",
            city: "Vadodara",
            state: "Gujarat",
            pinCode: "390010",
          }),
          billingAddress: JSON.stringify({
            fullName: "Sample Industrial Buyer",
            phone: "0000000000",
            line1: "Sample Unit, Makarpura GIDC",
            city: "Vadodara",
            state: "Gujarat",
            pinCode: "390010",
          }),
          state: "Gujarat",
          pinCode: "390010",
          subtotal: firstProd.discountPrice ?? firstProd.price,
          discountAmount: 0,
          shippingCharge: 250,
          totalAmount: (firstProd.discountPrice ?? firstProd.price) + 250,
          paymentMethod: "COD",
          paymentStatus: "PENDING",
          orderStatus: "SHIPPED",
          trackingNumber: "DEMO-TRK-VAD-8821",
          notes: "Sample demonstration order created by seed.",
          items: {
            create: [
              {
                productId: firstProd.id,
                productName: firstProd.name,
                productSku: firstProd.sku,
                packSize: firstProd.packSize,
                quantity: 1,
                unitPrice: firstProd.discountPrice ?? firstProd.price,
                totalPrice: firstProd.discountPrice ?? firstProd.price,
              },
            ],
          },
        },
      });
    }
  }

  // Remove any previously seeded sample reviews so no fake reviews remain
  await prisma.review.deleteMany({
    where: {
      title: { startsWith: "Sample Review" },
    },
  });
}

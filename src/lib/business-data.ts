export const BUSINESS_INFO = {
  name: "Kaushal Lubricants",
  alternateName: "Kaushal Associates",
  businessType: "Wholesale and Retail Supplier of Automotive and Industrial Lubricants",
  established: "Mid-1990s",
  address:
    "36/1 & 36/29, Abhishek Complex, GIDC Vadsar Road, Near Bank of Baroda, Makarpura GIDC, Vadodara, Gujarat, India",
  shortLocation: "Makarpura GIDC, Vadodara, Gujarat, India",
  openingHoursDisplay:
    "Monday–Saturday: ~8:30 AM – 7:00 PM / 7:30 PM | Sunday: ~8:30 AM / 9:00 AM – 12:30 PM",
  openingHoursNote:
    "Approximate timings based on published business listings — please confirm exact hours with the business owner.",
  mapsEmbedUrl:
    "https://www.google.com/maps?q=36/1+36/29+Abhishek+Complex+GIDC+Vadsar+Road+Near+Bank+of+Baroda+Makarpura+GIDC+Vadodara+Gujarat+India&output=embed",
  mapsDirectionsUrl:
    "https://www.google.com/maps/search/?api=1&query=Abhishek+Complex+GIDC+Vadsar+Road+Near+Bank+of+Baroda+Makarpura+GIDC+Vadodara+Gujarat+India",
  aboutParagraphs: [
    "Kaushal Lubricants, also operating as Kaushal Associates, is an established wholesale and retail supplier of automotive and industrial lubricants in Makarpura GIDC, Vadodara. With roots dating back to the mid-1990s, we have built our business around supplying genuine lubrication products from leading brands.",
    "We serve a wide range of customers, including individual vehicle owners, automobile workshops, transport operators, agricultural users, and industrial businesses.",
    "Our product portfolio includes engine oils, gear oils, hydraulic oils, automotive greases, industrial lubricants, coolants, and specialty fluids from trusted brands such as Castrol, Shell, Mobil, Servo, HP, MAK, Gulf, Veedol, and SKF.",
    "Our focus is on quality products, dependable service, and helping customers find suitable lubrication solutions for their vehicles and machinery.",
  ],
};

export interface BrandPortfolioItem {
  name: string;
  slug: string;
  shortCode: string;
  accentColor: string;
  description: string;
  highlights: string[];
}

export const BRAND_PORTFOLIO: BrandPortfolioItem[] = [
  {
    name: "Castrol",
    slug: "castrol",
    shortCode: "CASTROL",
    accentColor: "#16A34A",
    description:
      "Automotive and industrial lubricants including Castrol CRB commercial diesel oils, Castrol Spheerol greases, and engine protection ranges.",
    highlights: ["Castrol CRB", "Castrol Spheerol", "Engine & Gear Oils"],
  },
  {
    name: "Shell",
    slug: "shell",
    shortCode: "SHELL",
    accentColor: "#EAB308",
    description:
      "Global lubrication solutions featuring Shell Advance for two-wheelers, Shell Helix for passenger cars, and industrial hydraulic/machinery fluids.",
    highlights: ["Shell Advance", "Shell Helix", "Industrial Fluids"],
  },
  {
    name: "Mobil",
    slug: "mobil",
    shortCode: "MOBIL",
    accentColor: "#DC2626",
    description:
      "Synthetic and high-performance automotive engine oils, industrial gear lubricants, and bearing protection oils.",
    highlights: ["Synthetic Engine Oils", "Industrial Gear", "Hydraulic Fluids"],
  },
  {
    name: "Servo (IndianOil)",
    slug: "servo-indianoil",
    shortCode: "SERVO",
    accentColor: "#F97316",
    description:
      "IndianOil's flagship automotive and industrial lubricant portfolio for commercial fleets, agricultural equipment, and plant machinery.",
    highlights: ["IndianOil Servo", "Heavy Diesel Oils", "Industrial Oils"],
  },
  {
    name: "HP Lubricants",
    slug: "hp-lubricants",
    shortCode: "HP LUBES",
    accentColor: "#2563EB",
    description:
      "Reliable multigrade engine oils, gear oils, coolants, and AP3 multipurpose greases for workshops and transport operators.",
    highlights: ["Multigrade Oils", "AP3 Greases", "Transmission Fluids"],
  },
  {
    name: "MAK",
    slug: "mak",
    shortCode: "MAK",
    accentColor: "#EA580C",
    description:
      "Bharat Petroleum's automotive, tractor, two-wheeler, and industrial lubrication range.",
    highlights: ["4T & Tractor Oils", "Hydraulic ISO 68", "Cutting Oils"],
  },
  {
    name: "Gulf",
    slug: "gulf",
    shortCode: "GULF",
    accentColor: "#FF6B1A",
    description:
      "Automotive engine oils, heavy-duty diesel lubricants, gear oils, and industrial maintenance fluids.",
    highlights: ["Commercial Diesel", "Passenger Cars", "Gear & Axle Oils"],
  },
  {
    name: "Veedol",
    slug: "veedol",
    shortCode: "VEEDOL",
    accentColor: "#E11D48",
    description:
      "Trusted automotive engine oils, 4-stroke bike oils, transmission oils, and greases.",
    highlights: ["4-Stroke Oils", "CNG / Petrol Oils", "Automotive Greases"],
  },
  {
    name: "SKF",
    slug: "skf",
    shortCode: "SKF",
    accentColor: "#0EA5E9",
    description:
      "Specialized industrial and automotive bearing greases engineered for extended bearing life and high-load applications.",
    highlights: ["Bearing Greases", "Long-Life Synthetic", "Industrial Maintenance"],
  },
];

export interface SectorCategory {
  code: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
  shopQuery: string;
  items: string[];
}

export const VEHICLES_AND_INDUSTRIES: SectorCategory[] = [
  {
    code: "A",
    title: "Two-Wheelers",
    subtitle: "Bikes, scooters & commuter 4-stroke engines",
    imageUrl: "/images/official/shell-advance-ax7.jpg",
    imageAlt: "Shell Advance AX7 4T 10W-40 motorcycle engine oil bottle",
    shopQuery: "/shop?category=engine-oils",
    items: [
      "Motorcycle engine oils",
      "Scooter oils",
      "4-stroke engine oils",
      "Shell Advance",
      "Hero engine oils",
    ],
  },
  {
    code: "B",
    title: "Passenger Cars",
    subtitle: "Petrol, diesel & CNG passenger vehicles",
    imageUrl: "/images/official/castrol-gtx.jpg",
    imageAlt: "Castrol GTX 5W-30 petrol and diesel passenger car engine oil",
    shopQuery: "/shop?category=engine-oils",
    items: [
      "Petrol engine oils",
      "Diesel engine oils",
      "CNG/gas engine oils",
      "Synthetic engine oils",
      "Multigrade engine oils",
      "Shell Helix",
      "Toyota motor oil",
    ],
  },
  {
    code: "C",
    title: "Commercial and Heavy Vehicles",
    subtitle: "Trucks, buses, fleets & heavy transport",
    imageUrl: "/images/official/castrol-crb-banner.jpg",
    imageAlt: "Castrol CRB Turbomax heavy-duty commercial diesel engine oil",
    shopQuery: "/shop?category=gear-transmission-oils",
    items: [
      "Truck and bus engine oils",
      "Heavy-duty diesel engine oils",
      "Castrol CRB",
      "Diesel Exhaust Fluid (DEF)",
      "Tata Motors Diesel Fluid",
      "Gear oils",
      "Bearing greases",
    ],
  },
  {
    code: "D",
    title: "Agricultural and Industrial Equipment",
    subtitle: "Tractors, pumpsets, CNC & factory machinery",
    imageUrl: "/images/official/skf-lgmt2.png",
    imageAlt: "SKF LGMT 2 industrial bearing grease pails and cartridges",
    shopQuery: "/shop?category=hydraulic-industrial-fluids",
    items: [
      "Tractor engine oils",
      "Pumpset oils",
      "Hydraulic oils",
      "Cutting oils",
      "Industrial greases",
      "Factory machinery lubricants",
    ],
  },
];

export interface ExpandedCategoryOverview {
  name: string;
  slug: string;
  imageUrl: string;
  imageAlt: string;
  description: string;
  subProducts: string[];
  brands: string[];
}

export const EXPANDED_PRODUCT_CATEGORIES: ExpandedCategoryOverview[] = [
  {
    name: "Engine Oils",
    slug: "engine-oils",
    imageUrl: "/images/official/castrol-gtx.jpg",
    imageAlt: "Castrol GTX automotive engine oil packs",
    description:
      "Genuine automotive, two-wheeler, commercial diesel, tractor, and stationary engine oils supplied in retail packs and bulk containers.",
    subProducts: [
      "Synthetic engine oils",
      "Multigrade engine oils",
      "4-stroke engine oils",
      "Diesel engine oils",
      "Petrol engine oils",
      "Gas/CNG engine oils",
    ],
    brands: ["Castrol", "Shell", "Mobil", "Servo", "HP Lubricants", "MAK", "Gulf", "Veedol"],
  },
  {
    name: "Automotive and Industrial Greases",
    slug: "automotive-industrial-greases",
    imageUrl: "/images/official/skf-lgmt2.png",
    imageAlt: "SKF LGMT 2 automotive and industrial bearing grease buckets",
    description:
      "High-load automotive chassis, wheel bearing, and industrial machinery greases built for thermal stability and wear protection.",
    subProducts: [
      "AP3 Multipurpose Grease",
      "Castrol Spheerol",
      "Automotive grease",
      "Industrial grease",
      "Long-life synthetic bearing grease",
    ],
    brands: ["Castrol", "SKF", "Shell", "Servo", "HP Lubricants", "MAK", "Gulf", "Veedol"],
  },
  {
    name: "Gear and Transmission Oils",
    slug: "gear-transmission-oils",
    imageUrl: "/images/generic/gear-oil-pail.jpg",
    imageAlt: "Generic industrial gear oil pail and precision steel gears",
    description:
      "Extreme-pressure gear oils and transmission fluids for passenger axles, commercial gearboxes, tractors, and enclosed industrial drives.",
    subProducts: [
      "Automotive gear oils",
      "Heavy-duty gear oils",
      "Industrial gear oils",
      "Transmission oils",
    ],
    brands: ["Castrol", "Shell", "Mobil", "Servo", "HP Lubricants", "MAK", "Gulf"],
  },
  {
    name: "Hydraulic and Industrial Fluids",
    slug: "hydraulic-industrial-fluids",
    imageUrl: "/images/generic/hydraulic-drum-pail.jpg",
    imageAlt: "Generic 210L hydraulic oil drum and 20L industrial fluid pail",
    description:
      "Anti-wear hydraulic fluids, metalworking cutting oils, and plant machinery lubricants serving Makarpura GIDC manufacturing units.",
    subProducts: [
      "Hydraulic Oil ISO 68",
      "Hydraulic Oil ISO 320",
      "Cutting oils",
      "Industrial fluids",
      "Machinery lubricants",
    ],
    brands: ["Shell", "Mobil", "Castrol", "Servo", "HP Lubricants", "MAK", "Gulf"],
  },
  {
    name: "Coolants and Specialty Products",
    slug: "coolants-specialty-products",
    imageUrl: "/images/generic/specialty-fluid-cans.jpg",
    imageAlt: "Generic 20L and 5L coolant and specialty lubrication fluid containers",
    description:
      "Radiator coolants, Diesel Exhaust Fluid (DEF) for BS-VI commercial fleets, and specialty industrial maintenance fluids.",
    subProducts: [
      "Omega Coolant",
      "Engine coolants",
      "Diesel Exhaust Fluid (DEF)",
      "Other specialty lubrication products",
    ],
    brands: ["Castrol", "Shell", "Servo", "HP Lubricants", "MAK", "Gulf", "Veedol"],
  },
];

export const SEO_KEYWORDS = [
  "Kaushal Lubricants Vadodara",
  "Kaushal Associates Makarpura",
  "Lubricant dealer in Vadodara",
  "Engine oil distributor Vadodara",
  "Industrial lubricants supplier Vadodara",
  "Castrol dealer Vadodara",
  "Shell lubricant supplier Vadodara",
  "Automotive grease supplier Vadodara",
  "Hydraulic oil supplier Vadodara",
  "Wholesale lubricants Makarpura GIDC",
];


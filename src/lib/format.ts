export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function calculateShipping(
  subtotal: number,
  flatRate = 250,
  freeThreshold = 10000
): number {
  if (subtotal <= 0) return 0;
  return subtotal >= freeThreshold ? 0 : flatRate;
}

export function calculateDiscountPercent(price: number, discountPrice?: number | null): number {
  if (!discountPrice || discountPrice >= price || price <= 0) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export const ORDER_STATUS_STEPS = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "DISPATCHED",
  "DELIVERED",
] as const;

export function normalizeOrderStatus(status: string): string {
  if (status === "PLACED") return "PENDING";
  if (status === "PACKED") return "PROCESSING";
  if (status === "SHIPPED") return "DISPATCHED";
  return status;
}

export const ORDER_STATUS_META: Record<
  string,
  { label: string; colorClass: string; description: string }
> = {
  PENDING: {
    label: "Pending",
    colorClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    description: "Order request received. Kaushal Lubricants will contact you to confirm.",
  },
  PLACED: {
    label: "Pending",
    colorClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    description: "Order request received. Kaushal Lubricants will contact you to confirm.",
  },
  CONFIRMED: {
    label: "Confirmed",
    colorClass: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    description: "Order confirmed with customer and stock reserved.",
  },
  PROCESSING: {
    label: "Processing",
    colorClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    description: "Drums/packs being prepared and billed for dispatch.",
  },
  PACKED: {
    label: "Processing",
    colorClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    description: "Drums/packs being prepared and billed for dispatch.",
  },
  DISPATCHED: {
    label: "Dispatched",
    colorClass: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    description: "Dispatched from Makarpura GIDC, Vadodara.",
  },
  SHIPPED: {
    label: "Dispatched",
    colorClass: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    description: "Dispatched from Makarpura GIDC, Vadodara.",
  },
  DELIVERED: {
    label: "Delivered",
    colorClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    description: "Order delivered to customer destination.",
  },
  CANCELLED: {
    label: "Cancelled",
    colorClass: "bg-red-500/15 text-red-300 border-red-500/30",
    description: "Order cancelled and inventory restored.",
  },
};

export const PAYMENT_STATUS_META: Record<
  string,
  { label: string; colorClass: string }
> = {
  PENDING: {
    label: "Pending",
    colorClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  PAID: {
    label: "Paid",
    colorClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  FAILED: {
    label: "Failed",
    colorClass: "bg-red-500/15 text-red-300 border-red-500/30",
  },
  REFUNDED: {
    label: "Refunded",
    colorClass: "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
  },
};

export const INDIAN_STATES = [
  "Gujarat",
  "Maharashtra",
  "Rajasthan",
  "Madhya Pradesh",
  "Delhi",
  "Karnataka",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Haryana",
  "Punjab",
  "West Bengal",
  "Andhra Pradesh",
  "Kerala",
  "Odisha",
  "Chhattisgarh",
  "Jharkhand",
  "Bihar",
  "Assam",
  "Uttarakhand",
  "Himachal Pradesh",
  "Goa",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
];


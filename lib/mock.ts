/**
 * Demo data for running the app without a server. Turned on by EXPO_PUBLIC_USE_MOCK=1 in
 * development only. Nothing here is real and nothing is saved.
 */
import type { Category, HomeData, Locations, PaymentMethod, Product, ProductCardData, ProductPage, Quote } from "./types";

const picture = (text: string) => `https://placehold.co/600x750/eeeeee/111111/png?text=${encodeURIComponent(text)}`;

const CATEGORIES = [
  { name: "Hoodie", filter: "hoodie" },
  { name: "T-Shirt", filter: "t-shirt" },
  { name: "Shirt", filter: "shirt" },
  { name: "Jacket", filter: "jacket" },
];

// name, category, regular price, sale price, stock
const ROWS: [string, string, number, number, number][] = [
  ["Classic Black Hoodie", "hoodie", 1650, 1290, 24],
  ["Oversized Grey Hoodie", "hoodie", 1750, 1750, 12],
  ["Zip Up Hoodie", "hoodie", 1900, 1550, 0],
  ["Basic White Tee", "t-shirt", 550, 450, 50],
  ["Drop Shoulder Tee", "t-shirt", 690, 690, 35],
  ["Graphic Print Tee", "t-shirt", 750, 590, 18],
  ["Oxford Casual Shirt", "shirt", 1350, 1150, 20],
  ["Flannel Check Shirt", "shirt", 1450, 1450, 9],
  ["Denim Jacket", "jacket", 2450, 1990, 7],
  ["Bomber Jacket", "jacket", 2850, 2850, 14],
];

const cards: ProductCardData[] = ROWS.map(([name, category, regularPrice, salePrice, stock], i) => ({
  _id: (i + 1).toString(16).padStart(24, "0"),
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  category,
  regularPrice,
  salePrice,
  discount: Math.round(((regularPrice - salePrice) / regularPrice) * 100),
  image: picture(name),
  stock,
}));

const SIZES = ["M", "L", "XL", "XXL"];

function detail(slug: string): Product | null {
  const card = cards.find((c) => c.slug === slug);
  if (!card) return null;
  const category = CATEGORIES.find((c) => c.filter === card.category)!;
  const stock = card.stock ?? 0;
  return {
    _id: card._id,
    name: card.name,
    slug,
    category: { name: category.name, slug: category.filter },
    images: [card.image, picture(`${card.name} Back`)],
    description: "ডেমো পণ্যের বিবরণ।",
    descriptionHtml: "<p>ডেমো পণ্যের বিবরণ। আরামদায়ক কাপড়, প্রতিদিন ব্যবহারের উপযোগী।</p>",
    highlights: ["Premium fabric", "Regular fit", "Machine washable"],
    fabric: "100% Cotton",
    care: "Wash in cold water",
    regularPrice: card.regularPrice,
    salePrice: card.salePrice,
    discount: card.discount,
    colors: [{ name: "Black" }, { name: "White" }],
    sizes: SIZES.map((label, i) => ({ label, stock: Math.floor(stock / 4) + (i < stock % 4 ? 1 : 0) })),
    stock,
    sizeChart: {
      unit: "inch",
      rows: SIZES.map((size, i) => ({ size, chest: 38 + i * 2, length: 26 + i, sleeve: 23 + i * 0.5 })),
    },
    reviews: [
      { id: "r1", customerName: "Demo Customer", rating: 5, comment: "ডেমো রিভিউ", storeReply: null, isVerifiedPurchase: false },
    ],
    reviewSummary: { average: 5, total: 1 },
    related: cards.filter((c) => c.category === card.category && c.slug !== slug),
  };
}

const home: HomeData = {
  popular: cards.filter((_, i) => i % 2 === 0).concat(cards.filter((_, i) => i % 2 === 1)),
  newArrivals: [...cards].reverse(),
  saleBanner: { badge: "DEMO", title: "Winter Sale", subtitle: "ডেমো অফার", buttonText: "Shop Now" },
  events: [],
  store: {
    name: "Neeshanz",
    phone: "01700000000",
    whatsapp: "",
    email: "demo@example.com",
    address: "Dhaka, Bangladesh",
    businessHours: "10 AM - 8 PM",
    facebook: "",
    instagram: "",
  },
  maintenance: "ডেমো মোড: এখানকার সব তথ্য নকল।",
};

const categories: { categories: Category[]; saleCount: number } = {
  categories: CATEGORIES.map((c) => ({
    id: c.filter,
    name: c.name,
    slug: c.filter,
    label: "",
    filter: c.filter,
    count: cards.filter((p) => p.category === c.filter).length,
  })),
  saleCount: cards.filter((p) => p.discount > 0).length,
};

const locations: Locations = {
  divisions: [
    { id: 1, name_bn: "ঢাকা", name_en: "Dhaka" },
    { id: 2, name_bn: "চট্টগ্রাম", name_en: "Chattogram" },
  ],
  districts: [
    { id: 1, division_id: 1, name_bn: "ঢাকা", name_en: "Dhaka" },
    { id: 2, division_id: 2, name_bn: "চট্টগ্রাম", name_en: "Chattogram" },
  ],
  upazilas: [
    { id: 1, district_id: 1, name_bn: "সাভার", name_en: "Savar" },
    { id: 2, district_id: 2, name_bn: "পটিয়া", name_en: "Patiya" },
  ],
};

const paymentMethods: { methods: PaymentMethod[] } = {
  methods: [{ id: "bkash", name: "bKash", type: "Demo", number: "00000000000", instructions: ["ডেমো মোড: টাকা পাঠাবেন না।"] }],
};

function products(q: URLSearchParams): ProductPage {
  const page = Number(q.get("page")) || 1;
  const limit = Number(q.get("limit")) || 20;
  const category = q.get("category");
  const search = q.get("search")?.trim().toLowerCase();
  const slugs = q.get("slugs")?.split(",");
  const sort = q.get("sort");
  const found = cards.filter(
    (p) =>
      (!category || p.category === category) &&
      (!slugs || slugs.includes(p.slug)) &&
      (q.get("sale") !== "1" || p.discount > 0) &&
      (q.get("inStock") !== "1" || (p.stock ?? 0) > 0) &&
      (!search || `${p.name} ${p.category}`.toLowerCase().includes(search)),
  );
  if (sort === "price_asc") found.sort((a, b) => a.salePrice - b.salePrice);
  else if (sort === "price_desc") found.sort((a, b) => b.salePrice - a.salePrice);
  else if (sort === "discount") found.sort((a, b) => b.discount - a.discount);
  else found.reverse();
  return { products: found.slice((page - 1) * limit, page * limit), total: found.length, page, pages: Math.ceil(found.length / limit) };
}

type QuoteBody = { items: { productId: string; size?: string; color?: string; quantity: number }[]; districtId?: number };

function quote({ items, districtId }: QuoteBody): Quote {
  const lines = items.map(({ productId, size, color, quantity }) => {
    const p = cards.find((c) => c._id === productId);
    const problem = !p ? "পণ্যটি আর পাওয়া যাচ্ছে না" : (p.stock ?? 0) < quantity ? "পর্যাপ্ত স্টক নেই" : null;
    return { productId, size, color, quantity, unitPrice: p?.salePrice ?? 0, problem };
  });
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const deliveryCharge = districtId ? (Number(districtId) === 1 ? 70 : 130) : null;
  return {
    lines,
    subtotal,
    offers: [],
    offerDiscount: 0,
    couponCode: null,
    couponDiscount: 0,
    couponError: null,
    deliveryCharge,
    total: subtotal + (deliveryCharge ?? 0),
    codPayNow: deliveryCharge ?? 0,
    codPayLater: subtotal,
    freeDeliveryGap: null,
  };
}

/** Answers an app API path with demo data. `undefined` means demo mode doesn't cover it. */
export function mockResponse(path: string, body?: unknown): unknown {
  const [route, search = ""] = path.split("?");
  if (route === "/home") return home;
  if (route === "/categories") return categories;
  if (route === "/products") return products(new URLSearchParams(search));
  if (route.startsWith("/products/")) return detail(decodeURIComponent(route.slice(10))) ?? undefined;
  if (route === "/locations") return locations;
  if (route === "/payment-methods") return paymentMethods;
  if (route === "/checkout/quote") return quote(body as QuoteBody);
  if (route === "/orders/lookup") return { orders: [] };
  if (route.startsWith("/content/")) return { sections: [{ title: "Demo", body: "ডেমো মোডের লেখা।" }] };
  return undefined;
}

export interface ProductCardData {
  _id: string;
  name: string;
  slug: string;
  category?: string;
  salePrice: number;
  regularPrice: number;
  discount: number;
  image: string;
  stock?: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  category?: { name: string; slug: string };
  images: string[];
  description: string;
  descriptionHtml: string;
  highlights: string[];
  fabric?: string;
  care?: string;
  regularPrice: number;
  salePrice: number;
  discount: number;
  colors: { name: string; images?: string[] }[];
  sizes: { label: string; stock: number }[];
  stock: number;
  sizeChart: { unit: string; rows: { size: string; chest?: number | string; length?: number | string; sleeve?: number | string }[] } | null;
  reviews: { id: string; customerName: string; rating: number; comment: string; storeReply: string | null; isVerifiedPurchase: boolean }[];
  reviewSummary: { average: number; total: number };
  related: ProductCardData[];
}

export interface HomeData {
  popular: ProductCardData[];
  newArrivals: ProductCardData[];
  saleBanner: { badge: string; title: string; subtitle: string; buttonText: string } | null;
  events: { id: string; badge: string; title: string; subtitle: string; buttonText: string; productSlugs: string[] }[];
  store: {
    name: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    businessHours: string;
    facebook: string;
    instagram: string;
  };
  maintenance: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  label: string;
  filter: string;
  count: number;
}

export interface ProductPage {
  products: ProductCardData[];
  total: number;
  page: number;
  pages: number;
}

export interface Locations {
  divisions: { id: number; name_bn: string; name_en: string }[];
  districts: { id: number; division_id: number; name_bn: string; name_en: string }[];
  upazilas: { id: number; district_id: number; name_bn: string; name_en: string }[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  size?: string;
  color?: string;
  quantity: number;
  unitPrice: number;
}

export interface Quote {
  lines: { productId: string; size?: string; color?: string; unitPrice: number; problem: string | null }[];
  subtotal: number;
  offers: { title: string; amount: number }[];
  offerDiscount: number;
  couponCode: string | null;
  couponDiscount: number;
  couponError: string | null;
  deliveryCharge: number | null;
  total: number;
  codPayNow: number;
  codPayLater: number;
  freeDeliveryGap: number | null;
}

export interface DeliveryAddress {
  name: string;
  phone: string;
  email?: string;
  divisionId: number;
  districtId: number;
  upazilaId?: number;
  district: string;
  upazila?: string;
  address: string;
}

export interface SavedAddress {
  _id: string;
  label: string;
  name: string;
  phone: string;
  address: string;
  district: string;
  city: string;
  isDefault: boolean;
}

export interface User {
  _id: string;
  phone: string;
  name: string;
  email: string;
  profileImage: string;
  addresses: SavedAddress[];
}

export type WalletId = "bkash" | "nagad" | "rocket";

export interface PaymentMethod {
  id: WalletId;
  name: string;
  type: string;
  number: string;
  instructions: string[];
}

export type OrderStatus =
  | "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "returned" | "refunded";

export interface Order {
  _id: string;
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  customer: { name: string; phone: string; division?: string; district: string; upazila?: string; address: string };
  items: { name: string; slug: string; image: string; size?: string; color?: string; quantity: number; unitPrice: number; totalPrice: number }[];
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  couponCode?: string;
  totalAmount: number;
  dueAmount: number;
  payment: { method: "cod" | "online"; status: string; amount: number; gateway?: string; rejectionReason?: string };
  delivery: { courier?: string; trackingNumber?: string; trackingUrl?: string; shippedAt?: string; deliveredAt?: string; estimatedDeliveryAt?: string };
  activities: { title: string; status?: string; createdAt?: string }[];
  /** Present only when this device or account may submit the payment */
  payToken?: string;
}

export interface PlacedOrder {
  orderId: string;
  orderNumber: string;
  token?: string;
  totalAmount: number;
  payNow: number;
}

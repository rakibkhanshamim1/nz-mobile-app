import { Platform } from "react-native";
import { API_URL, USE_MOCK } from "./config";
import { mockResponse } from "./mock";
import { useAuth } from "@/store/auth";
import type {
  Category, HomeData, Locations, Order, PaymentMethod, PlacedOrder, Product, ProductPage, Quote, SavedAddress, User,
} from "./types";

export class ApiError extends Error {
  constructor(message: string, public status: number, public priceChanged = false) {
    super(message);
  }
}

const OFFLINE = "সার্ভারের সাথে সংযোগ করা যাচ্ছে না। ইন্টারনেট চেক করুন।";

async function request<T>(path: string, options: { method?: string; body?: unknown; headers?: Record<string, string> } = {}): Promise<T> {
  if (USE_MOCK) {
    const data = mockResponse(path, options.body);
    if (data === undefined) throw new ApiError("ডেমো মোডে এটি কাজ করে না।", 400);
    return data as T;
  }
  const token = useAuth.getState().token;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(__DEV__ ? `${OFFLINE}\n(${API_URL})` : OFFLINE, 0);
  } finally {
    clearTimeout(timer);
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.ok) {
    // An expired login quietly becomes a guest session
    if (res.status === 401 && token) useAuth.getState().logout();
    throw new ApiError(json?.error ?? OFFLINE, res.status, Boolean(json?.priceChanged));
  }
  return json.data as T;
}

const query = (params: Record<string, string | number | undefined>) => {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`);
  return parts.length ? `?${parts.join("&")}` : "";
};

type SavedOrderRef = { orderId: string; token: string };
type AddressInput = Omit<SavedAddress, "_id">;

export const api = {
  home: () => request<HomeData>("/home"),
  categories: () => request<{ categories: Category[]; saleCount: number }>("/categories"),
  products: (params: Record<string, string | number | undefined>) => request<ProductPage>(`/products${query(params)}`),
  product: (slug: string) => request<Product>(`/products/${encodeURIComponent(slug)}`),
  locations: () => request<Locations>("/locations"),
  paymentMethods: () => request<{ methods: PaymentMethod[] }>("/payment-methods"),
  quote: (body: unknown) => request<Quote>("/checkout/quote", { method: "POST", body }),
  placeOrder: (body: unknown) => request<PlacedOrder>("/orders", { method: "POST", body }),
  orders: (saved: SavedOrderRef[]) => request<{ orders: Order[] }>("/orders/lookup", { method: "POST", body: { orders: saved } }),
  order: (orderNumber: string, token?: string) =>
    request<Order>(`/orders/${encodeURIComponent(orderNumber)}`, { headers: token ? { "x-guest-token": token } : {} }),
  track: (orderNumber: string, phone: string) => request<Order>(`/orders/track${query({ orderNumber, phone })}`),
  requestOtp: (phone: string) => request<{ phone: string }>("/auth/otp", { method: "POST", body: { phone } }),
  verifyOtp: (phone: string, otp: string) =>
    request<{ token: string; user: User }>("/auth/verify", { method: "POST", body: { phone, otp } }),
  googleLogin: (body: { code: string; verifier: string; phone?: string }) =>
    request<{ token: string; user: User } | { needPhone: true }>("/auth/google/exchange", { method: "POST", body }),
  me: () => request<User>("/auth/me"),
  updateMe: (body: { name: string; email: string }) => request<User>("/auth/me", { method: "PATCH", body }),
  addAddress: (body: AddressInput) => request<User>("/auth/addresses", { method: "POST", body }),
  updateAddress: (id: string, body: AddressInput) => request<User>(`/auth/addresses/${id}`, { method: "PUT", body }),
  deleteAddress: (id: string) => request<User>(`/auth/addresses/${id}`, { method: "DELETE" }),
  content: (page: string) => request<{ sections: { title: string; body: string }[] }>(`/content/${page}`),
};

export interface PaymentSubmission {
  orderId: string;
  token: string;
  gateway: string;
  senderAccount: string;
  transactionId?: string;
  screenshot?: { uri: string; name: string; type: string };
}

/**
 * Sends payment proof to the website's own payment endpoint. XMLHttpRequest is used because it
 * uploads a file from its local address on both Android and iOS.
 */
export async function submitPayment(p: PaymentSubmission): Promise<void> {
  const form = new FormData();
  form.append("gateway", p.gateway);
  form.append("senderAccount", p.senderAccount);
  if (p.transactionId) form.append("transactionId", p.transactionId);
  if (p.screenshot) {
    if (Platform.OS === "web") {
      const blob = await (await fetch(p.screenshot.uri)).blob();
      form.append("screenshot", blob, p.screenshot.name);
    } else {
      form.append("screenshot", p.screenshot as unknown as Blob);
    }
  }
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/api/orders/${p.orderId}/payment`);
    xhr.setRequestHeader("x-guest-token", p.token);
    xhr.timeout = 60000;
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let message = OFFLINE;
      try {
        message = JSON.parse(xhr.responseText).error ?? message;
      } catch {}
      reject(new ApiError(message, xhr.status));
    };
    xhr.onerror = xhr.ontimeout = () => reject(new ApiError(OFFLINE, 0));
    xhr.send(form);
  });
}

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storage } from "./persist";
import type { CartItem } from "@/lib/types";

export const MAX_QTY = 20;

export const lineKey = (i: { productId: string; size?: string; color?: string }) =>
  `${i.productId}|${i.size ?? ""}|${i.color ?? ""}`;

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0);

interface CartState {
  items: CartItem[];
  /** A "Buy Now" product — checked out on its own, leaving the cart untouched */
  buyNow: CartItem | null;
  add: (item: CartItem) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setBuyNow: (item: CartItem | null) => void;
  /** Takes the current prices the server reported */
  syncPrices: (lines: { productId: string; size?: string; color?: string; unitPrice: number }[]) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      buyNow: null,
      add: (item) =>
        set((s) => {
          const key = lineKey(item);
          const found = s.items.some((i) => lineKey(i) === key);
          return {
            items: found
              ? s.items.map((i) =>
                  lineKey(i) === key ? { ...item, quantity: Math.min(MAX_QTY, i.quantity + item.quantity) } : i,
                )
              : [...s.items, item],
          };
        }),
      setQuantity: (key, quantity) =>
        set((s) => ({
          items: s.items.map((i) =>
            lineKey(i) === key ? { ...i, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : i,
          ),
          buyNow:
            s.buyNow && lineKey(s.buyNow) === key
              ? { ...s.buyNow, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) }
              : s.buyNow,
        })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => lineKey(i) !== key) })),
      clear: () => set({ items: [] }),
      setBuyNow: (buyNow) => set({ buyNow }),
      syncPrices: (lines) =>
        set((s) => {
          const price = new Map(lines.filter((l) => l.unitPrice > 0).map((l) => [lineKey(l), l.unitPrice]));
          let changed = false;
          const items = s.items.map((i) => {
            const next = price.get(lineKey(i));
            if (next === undefined || next === i.unitPrice) return i;
            changed = true;
            return { ...i, unitPrice: next };
          });
          return changed ? { items } : s;
        }),
    }),
    { name: "nz-cart", storage, partialize: (s) => ({ items: s.items }) },
  ),
);

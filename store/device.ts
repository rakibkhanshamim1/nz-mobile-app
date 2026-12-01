import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storage } from "./persist";
import type { DeliveryAddress } from "@/lib/types";

export interface DeviceOrder {
  orderId: string;
  orderNumber: string;
  token: string;
}

/** What a guest needs remembered: their delivery address and the orders placed from this phone. */
interface DeviceState {
  address: DeliveryAddress | null;
  orders: DeviceOrder[];
  setAddress: (address: DeliveryAddress | null) => void;
  addOrder: (order: DeviceOrder) => void;
}

export const useDevice = create<DeviceState>()(
  persist(
    (set) => ({
      address: null,
      orders: [],
      setAddress: (address) => set({ address }),
      addOrder: (order) => set((s) => ({ orders: [order, ...s.orders].slice(0, 50) })),
    }),
    { name: "nz-device", storage },
  ),
);

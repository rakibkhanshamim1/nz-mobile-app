import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { useAuth } from "@/store/auth";
import { useDevice } from "@/store/device";

export const useHome = () => useQuery({ queryKey: ["home"], queryFn: api.home });
export const useCategories = () => useQuery({ queryKey: ["categories"], queryFn: api.categories });
export const useLocations = () => useQuery({ queryKey: ["locations"], queryFn: api.locations, staleTime: Infinity });
export const usePaymentMethods = () => useQuery({ queryKey: ["payment-methods"], queryFn: api.paymentMethods });

/** The account's orders plus the guest orders placed from this phone. */
export function useOrders() {
  const token = useAuth((s) => s.token);
  const saved = useDevice((s) => s.orders);
  return useQuery({
    queryKey: ["orders", token, saved.map((o) => o.orderId)],
    queryFn: () => api.orders(saved.map(({ orderId, token: t }) => ({ orderId, token: t }))),
    enabled: Boolean(token) || saved.length > 0,
  });
}

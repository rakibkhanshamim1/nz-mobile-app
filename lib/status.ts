import type { Order, OrderStatus } from "./types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Order Placed",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
  refunded: "Refunded",
};

export const PAYMENT_LABEL: Record<string, string> = {
  pending: "Pending",
  processing: "Verifying",
  paid: "Paid",
  partially_paid: "Partly paid",
  failed: "Rejected",
  refunded: "Refunded",
  partially_refunded: "Partly refunded",
};

export const STEPS: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];

export const isStopped = (s: OrderStatus) => s === "cancelled" || s === "returned" || s === "refunded";

export function stepTime(order: Order, step: OrderStatus): string | undefined {
  if (step === "pending") return order.createdAt;
  const logged = [...order.activities].reverse().find((a) => a.status === step)?.createdAt;
  if (logged) return logged;
  if (step === "shipped") return order.delivery.shippedAt;
  if (step === "delivered") return order.delivery.deliveredAt;
  return undefined;
}

/** The website's rule: money is still owed online and nothing is waiting to be checked. */
export const canPay = (o: Order) =>
  !isStopped(o.status) && o.payment.amount > 0 && (o.payment.status === "pending" || o.payment.status === "failed");

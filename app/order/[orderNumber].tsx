import { Linking, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api";
import { imageUri } from "@/lib/config";
import { downloadInvoice } from "@/lib/invoice";
import { date, dateTime, money } from "@/lib/format";
import { addressLine } from "@/lib/address";
import { PAYMENT_LABEL, STATUS_LABEL, STEPS, canPay, isStopped, stepTime } from "@/lib/status";
import { useTheme, radius, space } from "@/lib/theme";
import { useDevice } from "@/store/device";
import { Header, IconButton } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { Card, SummaryRow } from "@/components/ui/Bits";
import { ErrorState, Skeleton } from "@/components/ui/States";
import type { Order } from "@/lib/types";

export default function TrackOrder() {
  const t = useTheme();
  const { orderNumber, phone } = useLocalSearchParams<{ orderNumber: string; phone?: string }>();
  const token = useDevice((s) => s.orders.find((o) => o.orderNumber === orderNumber)?.token);
  const query = useQuery({
    queryKey: ["order", orderNumber, phone, token],
    queryFn: () => (phone ? api.track(orderNumber, phone) : api.order(orderNumber, token)),
    staleTime: 0,
  });

  return (
    <View style={{ flex: 1 }}>
      <Header title="Track Order" right={<IconButton icon="refresh" label="Refresh" onPress={() => query.refetch()} />} />
      {query.isPending ? (
        <View style={{ padding: space, gap: 14 }}>
          <Skeleton style={{ height: 130 }} />
          <Skeleton style={{ height: 280 }} />
        </View>
      ) : query.data ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={t.text} colors={["#000"]} />}
          contentContainerStyle={{ padding: space, gap: 18, paddingBottom: 40 }}
        >
          <Details order={query.data} />
        </ScrollView>
      ) : (
        <ErrorState error={query.error} retry={query.refetch} />
      )}
    </View>
  );
}

function Details({ order }: { order: Order }) {
  const t = useTheme();
  const stopped = isStopped(order.status);
  const reached = STEPS.indexOf(order.status);
  const eta = order.delivery.estimatedDeliveryAt;

  return (
    <>
      <Card style={{ alignItems: "center", gap: 4, paddingVertical: 20 }}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: t.primary, alignItems: "center", justifyContent: "center", marginBottom: 6 }}>
          <Ionicons name={stopped ? "close" : "checkmark"} size={30} color={t.onPrimary} />
        </View>
        <Text size={17} weight="bold" selectable center>
          Order #{order.orderNumber}
        </Text>
        <Text size={12} mute>
          Placed on {date(order.createdAt)}
        </Text>
      </Card>

      {stopped ? (
        <Text size={16} weight="bold" center>
          This order is {STATUS_LABEL[order.status].toLowerCase()}.
        </Text>
      ) : (
        <View style={{ paddingHorizontal: 4 }}>
          {STEPS.map((step, i) => {
            const done = i <= reached;
            const last = i === STEPS.length - 1;
            const when = done ? stepTime(order, step) : undefined;
            return (
              <View key={step} style={{ flexDirection: "row", gap: 16, minHeight: last ? 30 : 56 }}>
                <View style={{ alignItems: "center", width: 26 }}>
                  <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: done ? t.primary : t.line, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name={step === "shipped" && done ? "car" : "checkmark"} size={15} color={done ? t.onPrimary : t.mute} />
                  </View>
                  {!last && <View style={{ flex: 1, width: 2, backgroundColor: i < reached ? t.primary : t.line }} />}
                </View>
                <View style={{ flex: 1, paddingTop: 2 }}>
                  <Text weight={done ? "semibold" : "regular"} mute={!done}>
                    {STATUS_LABEL[step]}
                  </Text>
                  {when ? (
                    <Text size={12} mute>
                      {dateTime(when)}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      )}

      {!stopped && (order.status === "shipped" || eta) && order.status !== "delivered" ? (
        <Card style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
          <Ionicons name="car" size={30} color={t.text} />
          <View style={{ flex: 1 }}>
            <Text weight="semibold">{order.status === "shipped" ? "Your order is on the way!" : "We are preparing your order"}</Text>
            {eta ? (
              <Text size={12} mute>
                Expected delivery: {date(eta)}
              </Text>
            ) : null}
          </View>
        </Card>
      ) : null}

      {order.delivery.courier || order.delivery.trackingNumber ? (
        <Card style={{ gap: 8 }}>
          {order.delivery.courier ? <SummaryRow label="Courier" value={order.delivery.courier} /> : null}
          {order.delivery.trackingNumber ? <SummaryRow label="Tracking no." value={order.delivery.trackingNumber} /> : null}
          {order.delivery.trackingUrl?.startsWith("https://") ? (
            <Button title="Open courier tracking" variant="outline" small onPress={() => Linking.openURL(order.delivery.trackingUrl!)} />
          ) : null}
        </Card>
      ) : null}

      <View style={{ gap: 12 }}>
        <Text size={16} weight="bold">
          Items
        </Text>
        {order.items.map((item, i) => (
          <Pressable key={i} onPress={() => router.push({ pathname: "/product/[slug]", params: { slug: item.slug } })} style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <Image source={imageUri(item.image)} style={{ width: 58, height: 62, borderRadius: radius.sm, backgroundColor: t.card }} contentFit="cover" />
            <View style={{ flex: 1 }}>
              <Text weight="semibold" size={13} numberOfLines={2}>
                {item.name}
              </Text>
              <Text size={12} mute>
                {[item.color, item.size, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}
              </Text>
            </View>
            <Text weight="bold">{money(item.totalPrice)}</Text>
          </Pressable>
        ))}
      </View>

      <Card style={{ gap: 8 }}>
        <SummaryRow label="Subtotal" value={money(order.subtotal)} />
        {order.discount > 0 && <SummaryRow label={order.couponCode ? `Discount (${order.couponCode})` : "Discount"} value={`- ${money(order.discount)}`} />}
        <SummaryRow label="Shipping" value={order.deliveryCharge ? money(order.deliveryCharge) : "Free"} />
        <SummaryRow strong label="Total" value={money(order.totalAmount)} />
        <SummaryRow label="Payment" value={order.payment.method === "cod" ? "Cash on Delivery" : (order.payment.gateway ?? "Online")} />
        {order.payment.amount > 0 && <SummaryRow label="Online payment status" value={PAYMENT_LABEL[order.payment.status] ?? order.payment.status} />}
        {order.payment.method === "cod" && order.dueAmount > 0 && <SummaryRow label="Pay on delivery" value={money(order.dueAmount)} />}
      </Card>

      {order.payment.status === "failed" && order.payment.rejectionReason ? <Text weight="bold">ⓘ {order.payment.rejectionReason}</Text> : null}
      {order.payToken && canPay(order) ? (
        <Button
          title={`Pay ${money(order.payment.amount)}`}
          arrow
          onPress={() =>
            router.push({
              pathname: "/payment",
              params: { orderNumber: order.orderNumber, token: order.payToken! },
            })
          }
        />
      ) : null}

      <Button title="ইনভয়েস ডাউনলোড করুন" variant="outline" icon="download-outline" onPress={() => downloadInvoice(order.orderNumber)} />

      <Card style={{ gap: 2 }}>
        <Text weight="semibold">{order.customer.name}</Text>
        <Text size={13} mute>
          {addressLine(order.customer)}
        </Text>
        <Text size={13} mute>
          {order.customer.phone}
        </Text>
      </Card>
    </>
  );
}

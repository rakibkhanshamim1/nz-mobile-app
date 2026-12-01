import { Pressable, RefreshControl, ScrollView, View } from "react-native";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { imageUri } from "@/lib/config";
import { date, money } from "@/lib/format";
import { STATUS_LABEL, canPay } from "@/lib/status";
import { useOrders } from "@/lib/queries";
import { useTheme, radius, space } from "@/lib/theme";
import { useAuth } from "@/store/auth";
import { Header, IconButton } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { Empty, ErrorState, Skeleton } from "@/components/ui/States";

export default function Orders() {
  const t = useTheme();
  const token = useAuth((s) => s.token);
  const query = useOrders();
  const orders = query.data?.orders ?? [];
  const { refetch, isEnabled } = query;

  useFocusEffect(
    useCallback(() => {
      if (isEnabled) refetch();
    }, [isEnabled, refetch]),
  );

  const track = () => router.push("/track");

  return (
    <View style={{ flex: 1 }}>
      <Header title="My Orders" right={<IconButton icon="locate-outline" label="Track an order" onPress={track} />} />
      {query.isEnabled && query.isPending ? (
        <View style={{ padding: space, gap: 12 }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} style={{ height: 130 }} />
          ))}
        </View>
      ) : query.error && !orders.length ? (
        <ErrorState error={query.error} retry={query.refetch} />
      ) : !orders.length ? (
        <View style={{ flex: 1 }}>
          <Empty icon="clipboard-outline" title="No orders yet" message="Orders placed from this phone appear here. No account needed." action="Track an Order" onAction={track} />
          {!token && <Button title="Login to see past orders" variant="outline" onPress={() => router.push("/login")} style={{ margin: space }} />}
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void refetch()} tintColor={t.text} colors={["#000"]} />}
          contentContainerStyle={{ padding: space, paddingTop: 6, gap: 12 }}
        >
          {orders.map((o) => (
            <Pressable
              key={o._id}
              onPress={() => router.push({ pathname: "/order/[orderNumber]", params: { orderNumber: o.orderNumber } })}
              style={({ pressed }) => ({ backgroundColor: t.card, borderRadius: radius.lg, padding: 14, gap: 12, opacity: pressed ? 0.7 : 1 })}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text weight="bold" size={13}>
                    #{o.orderNumber}
                  </Text>
                  <Text size={12} mute>
                    {date(o.createdAt)}
                  </Text>
                </View>
                <View style={{ backgroundColor: t.primary, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <Text size={11} weight="semibold" color={t.onPrimary}>
                    {STATUS_LABEL[o.status]}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                {o.items.slice(0, 4).map((i, n) => (
                  <Image key={n} source={imageUri(i.image)} style={{ width: 48, height: 52, borderRadius: radius.sm, backgroundColor: t.bg }} contentFit="cover" />
                ))}
                <View style={{ flex: 1, alignItems: "flex-end" }}>
                  <Text size={16} weight="bold">
                    {money(o.totalAmount)}
                  </Text>
                  {canPay(o) ? (
                    <Text size={11} weight="semibold" style={{ textDecorationLine: "underline" }}>
                      Payment due
                    </Text>
                  ) : null}
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

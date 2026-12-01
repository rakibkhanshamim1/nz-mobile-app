import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { imageUri } from "@/lib/config";
import { money } from "@/lib/format";
import { useTheme, radius, space } from "@/lib/theme";
import { lineKey, useCart } from "@/store/cart";
import { useDevice } from "@/store/device";
import { Header, IconButton } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { Divider, SummaryRow } from "@/components/ui/Bits";
import { Empty } from "@/components/ui/States";
import { Sheet } from "@/components/ui/Sheet";
import { QuantityStepper } from "@/components/QuantityStepper";

export default function Cart() {
  const t = useTheme();
  const { items, setQuantity, remove, clear, syncPrices } = useCart();
  const districtId = useDevice((s) => s.address?.districtId);
  const [confirmClear, setConfirmClear] = useState(false);

  const body = {
    items: items.map(({ productId, size, color, quantity }) => ({ productId, size, color, quantity })),
    districtId,
  };
  const quote = useQuery({
    queryKey: ["quote", body],
    queryFn: () => api.quote(body),
    enabled: items.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  useEffect(() => {
    if (quote.data) syncPrices(quote.data.lines);
  }, [quote.data, syncPrices]);

  const q = quote.data;
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const blocked = q?.lines.some((l) => l.problem && items.some((i) => lineKey(i) === lineKey(l)));

  return (
    <View style={{ flex: 1 }}>
      <Header title="My Cart" right={items.length ? <IconButton icon="trash-outline" label="Empty cart" onPress={() => setConfirmClear(true)} /> : null} />
      {!items.length ? (
        <Empty icon="cart-outline" title="Your cart is empty" message="Add something you love and it will show up here." action="Start Shopping" onAction={() => router.navigate("/shop")} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: space, paddingTop: 6, gap: 14 }}>
          {items.map((item) => {
            const key = lineKey(item);
            const problem = q?.lines.find((l) => lineKey(l) === key)?.problem;
            const variant = [item.color, item.size].filter(Boolean).join(" - ");
            return (
              <View key={key} style={{ flexDirection: "row", gap: 14, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
                <Pressable onPress={() => router.push({ pathname: "/product/[slug]", params: { slug: item.slug } })}>
                  <Image source={imageUri(item.image)} style={{ width: 84, height: 92, borderRadius: radius.md, backgroundColor: t.card }} contentFit="cover" />
                </Pressable>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text weight="semibold" numberOfLines={2}>
                    {item.name}
                  </Text>
                  {variant ? (
                    <Text size={12} mute>
                      {variant}
                    </Text>
                  ) : null}
                  {problem ? (
                    <Text size={12} weight="bold">
                      ⓘ {problem}
                    </Text>
                  ) : null}
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 }}>
                    <Text size={15} weight="bold" style={{ flex: 1 }}>
                      {money(item.unitPrice)}
                    </Text>
                    <QuantityStepper value={item.quantity} onChange={(v) => setQuantity(key, v)} />
                    <IconButton icon="trash-outline" label="Remove" size={20} onPress={() => remove(key)} />
                  </View>
                </View>
              </View>
            );
          })}

          {q?.freeDeliveryGap ? (
            <Text size={13} weight="medium" center>
              Add {money(q.freeDeliveryGap)} more for free delivery
            </Text>
          ) : null}

          <View style={{ gap: 8 }}>
            <SummaryRow label="Subtotal" value={money(subtotal)} />
            {q?.offers.map((o) => (
              <SummaryRow key={o.title} label={o.title} value={`- ${money(o.amount)}`} />
            ))}
            <SummaryRow
              label="Shipping"
              value={!q || q.deliveryCharge === null ? "At checkout" : q.deliveryCharge === 0 ? "Free" : money(q.deliveryCharge)}
            />
            <Divider />
            <SummaryRow strong label="Total" value={money(q ? q.total : subtotal)} />
          </View>
          {quote.error ? (
            <Pressable onPress={() => quote.refetch()}>
              <Text size={13} weight="semibold" center>
                ⓘ {quote.error.message} — tap to retry
              </Text>
            </Pressable>
          ) : null}
          <Button title="Proceed to Checkout" arrow disabled={blocked} onPress={() => router.push("/checkout")} />
        </ScrollView>
      )}

      <Sheet visible={confirmClear} title="Empty your cart?" onClose={() => setConfirmClear(false)}>
        <View style={{ paddingHorizontal: 20, gap: 10 }}>
          <Button
            title="Remove all items"
            onPress={() => {
              clear();
              setConfirmClear(false);
            }}
          />
          <Button title="Keep them" variant="outline" onPress={() => setConfirmClear(false)} />
        </View>
      </Sheet>
    </View>
  );
}

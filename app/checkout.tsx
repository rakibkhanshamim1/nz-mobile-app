import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, ApiError } from "@/lib/api";
import { money } from "@/lib/format";
import { addressLine, toDelivery } from "@/lib/address";
import { useLocations } from "@/lib/queries";
import { useTheme, radius, space } from "@/lib/theme";
import { useAuth } from "@/store/auth";
import { useCart } from "@/store/cart";
import { useDevice } from "@/store/device";
import { toast } from "@/store/toast";
import { Header, IconButton } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, Divider, Radio, SummaryRow } from "@/components/ui/Bits";
import { Empty } from "@/components/ui/States";
import { Sheet } from "@/components/ui/Sheet";

export default function Checkout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const client = useQueryClient();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isBuyNow = mode === "buynow";
  const { items: cart, buyNow, clear, setBuyNow } = useCart();
  const items = isBuyNow ? (buyNow ? [buyNow] : []) : cart;
  const { address, setAddress, addOrder } = useDevice();
  const user = useAuth((s) => s.user);
  const locations = useLocations();

  const [pay, setPay] = useState<"cod" | "online">("cod");
  const [note, setNote] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [placing, setPlacing] = useState(false);
  const [done, setDone] = useState(false);
  const [picker, setPicker] = useState(false);
  const [error, setError] = useState("");

  // A signed-in customer starts with their default saved address
  useEffect(() => {
    if (address || !user?.addresses.length || !locations.data) return;
    const preferred = user.addresses.find((a) => a.isDefault) ?? user.addresses[0];
    const delivery = toDelivery(preferred, locations.data);
    if (delivery) setAddress(delivery);
  }, [address, user, locations.data, setAddress]);

  const lines = items.map(({ productId, size, color, quantity }) => ({ productId, size, color, quantity }));
  const body = { items: lines, districtId: address?.districtId, couponCode: coupon || undefined };
  const quote = useQuery({
    queryKey: ["quote", body],
    queryFn: () => api.quote(body),
    enabled: items.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
  const q = quote.data;
  const problem = q?.lines.find((l) => l.problem)?.problem;

  const addressForm = () => router.push({ pathname: "/address-form", params: { target: "checkout" } });

  const placeOrder = async () => {
    setError("");
    if (!address) return setError("ডেলিভারি ঠিকানা যোগ করুন");
    if (!q || quote.isFetching) return;
    setPlacing(true);
    try {
      const order = await api.placeOrder({
        customer: address,
        items: lines,
        note,
        paymentMethod: pay,
        mode: isBuyNow ? "buynow" : "cart",
        couponCode: q.couponCode ?? undefined,
        expectedTotal: q.total,
      });
      setDone(true);
      if (order.token) addOrder({ orderId: order.orderId, orderNumber: order.orderNumber, token: order.token });
      if (isBuyNow) setBuyNow(null);
      else clear();
      client.invalidateQueries({ queryKey: ["orders"] });
      client.invalidateQueries({ queryKey: ["product"] });

      if (order.payNow > 0 && order.token) {
        router.replace({
          pathname: "/payment",
          params: {
            orderId: order.orderId,
            orderNumber: order.orderNumber,
            token: order.token,
          },
        });
      } else {
        router.replace({ pathname: "/order-success", params: { orderNumber: order.orderNumber } });
      }
    } catch (e) {
      if (e instanceof ApiError && e.priceChanged) quote.refetch();
      const message = e instanceof Error ? e.message : "অর্ডার করা যায়নি";
      setError(message);
      toast(message);
    } finally {
      setPlacing(false);
    }
  };

  if (!items.length)
    return (
      <View style={{ flex: 1 }}>
        <Header title="Checkout" />
        {!done && <Empty icon="cart-outline" title="Nothing to check out" action="Start Shopping" onAction={() => router.replace("/shop")} />}
      </View>
    );

  // The same two choices as the website; the wallet is picked on the payment screen
  const options = [
    { id: "cod" as const, label: "ক্যাশ অন ডেলিভারি", note: "পণ্য পেলে টাকা দিন · শুধু ডেলিভারি চার্জ অগ্রিম", icon: "cash-outline" as const },
    { id: "online" as const, label: "মোবাইল ব্যাংকিং", note: "bKash / Nagad / Rocket · সম্পূর্ণ টাকা এখনই", icon: "phone-portrait-outline" as const },
  ];

  const title = (label: string, action?: string, onAction?: () => void) => (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <Text size={16} weight="bold">
        {label}
      </Text>
      {action ? (
        <Pressable hitSlop={10} onPress={onAction}>
          <Text size={13} weight="semibold">
            {action}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Header title="Checkout" />
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: space, gap: 14 }}>
        {title("Delivery Address", address ? "Add New Address" : undefined, addressForm)}
        {address ? (
          <Card style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <Ionicons name="location" size={22} color={t.text} />
            <Pressable style={{ flex: 1 }} disabled={!user?.addresses.length} onPress={() => setPicker(true)}>
              <Text weight="semibold">{address.name}</Text>
              <Text size={13} mute>
                {addressLine(address)}
              </Text>
              <Text size={13} mute>
                {address.phone}
              </Text>
              {user && user.addresses.length > 0 ? (
                <Text size={12} weight="semibold" style={{ marginTop: 4, textDecorationLine: "underline" }}>
                  Choose a saved address
                </Text>
              ) : null}
            </Pressable>
            <IconButton icon="pencil-outline" label="Edit address" onPress={() => router.push({ pathname: "/address-form", params: { target: "checkout", edit: "1" } })} />
          </Card>
        ) : (
          <Button title="Add Delivery Address" variant="soft" icon="add" onPress={addressForm} />
        )}

        {title("Payment Method")}
        <Card style={{ paddingVertical: 4 }}>
          {options.map((o, i) => (
            <Pressable
              key={o.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: pay === o.id }}
              onPress={() => setPay(o.id)}
              style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 62, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}
            >
              <Radio selected={pay === o.id} />
              <Ionicons name={o.icon} size={20} color={t.text} />
              <View style={{ flex: 1 }}>
                <Text weight={pay === o.id ? "semibold" : "regular"}>{o.label}</Text>
                <Text size={12} mute>
                  {o.note}
                </Text>
              </View>
            </Pressable>
          ))}
        </Card>

        {title("Coupon")}
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Input placeholder="Coupon code" value={couponInput} onChangeText={setCouponInput} autoCapitalize="characters" autoCorrect={false} />
          </View>
          <Button
            title={coupon ? "Remove" : "Apply"}
            variant="outline"
            style={{ height: 50 }}
            onPress={() => {
              if (coupon) {
                setCoupon("");
                setCouponInput("");
              } else setCoupon(couponInput.trim());
            }}
          />
        </View>
        {coupon && q && !quote.isPlaceholderData ? (
          <Text size={13} weight="semibold">
            {q.couponError ? `ⓘ ${q.couponError}` : `✓ ${q.couponCode} applied`}
          </Text>
        ) : null}

        <Input label="Order note (optional)" placeholder="Anything we should know?" value={note} onChangeText={setNote} multiline maxLength={500} />

        <Divider />
        {q ? (
          <View style={{ gap: 8 }}>
            <SummaryRow label={`Subtotal (${items.reduce((n, i) => n + i.quantity, 0)} items)`} value={money(q.subtotal)} />
            {q.offers.map((o) => (
              <SummaryRow key={o.title} label={o.title} value={`- ${money(o.amount)}`} />
            ))}
            {q.couponDiscount > 0 && <SummaryRow label="Coupon discount" value={`- ${money(q.couponDiscount)}`} />}
            <SummaryRow label="Shipping" value={q.deliveryCharge === null ? "Add address" : q.deliveryCharge === 0 ? "Free" : money(q.deliveryCharge)} />
            <SummaryRow strong label="Order Summary" value={money(q.total)} />
            {pay === "cod" && q.codPayNow > 0 && (
              <View style={{ borderRadius: radius.md, borderWidth: 1, borderColor: t.line, padding: 12, gap: 4 }}>
                <SummaryRow label="Pay online now (delivery charge)" value={money(q.codPayNow)} />
                <SummaryRow label="Pay on delivery" value={money(q.codPayLater)} />
              </View>
            )}
          </View>
        ) : (
          <Text mute center>
            {quote.error ? quote.error.message : "Calculating..."}
          </Text>
        )}
        {problem || error ? (
          <Text weight="bold" center>
            ⓘ {problem ?? error}
          </Text>
        ) : null}
      </ScrollView>

      <View style={{ paddingHorizontal: space, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 14), gap: 8, borderTopWidth: 1, borderTopColor: t.line }}>
        <Button title="Place Order" loading={placing} disabled={!q || Boolean(problem) || quote.isFetching} onPress={placeOrder} />
        <Pressable onPress={() => router.push({ pathname: "/info/[page]", params: { page: "return-policy" } })}>
          <Text size={11} mute center>
            By placing the order you agree to our terms and return policy.
          </Text>
        </Pressable>
      </View>

      <Sheet visible={picker} title="Saved Addresses" onClose={() => setPicker(false)}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
          {user?.addresses.map((a) => (
            <Pressable
              key={a._id}
              onPress={() => {
                const delivery = locations.data && toDelivery(a, locations.data);
                if (delivery) setAddress(delivery);
                else toast("এই ঠিকানার জেলা মেলেনি। ঠিকানাটি সম্পাদনা করুন।");
                setPicker(false);
              }}
              style={{ backgroundColor: t.card, borderRadius: radius.md, padding: 14 }}
            >
              <Text weight="semibold">
                {a.label} · {a.name}
              </Text>
              <Text size={13} mute>
                {addressLine(a)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </Sheet>
    </KeyboardAvoidingView>
  );
}

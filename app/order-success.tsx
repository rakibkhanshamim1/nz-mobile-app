import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { downloadInvoice } from "@/lib/invoice";
import { useTheme } from "@/lib/theme";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";

export default function OrderSuccess() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { orderNumber, paid } = useLocalSearchParams<{ orderNumber: string; paid?: string }>();
  return (
    <View style={{ flex: 1, padding: 24, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20 }}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 10 }}>
        <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: t.primary, alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
          <Ionicons name="checkmark" size={54} color={t.onPrimary} />
        </View>
        <Text size={24} weight="heavy" center>
          {paid ? "পেমেন্ট জমা সফল!" : "অর্ডার সফল!"}
        </Text>
        <Text mute center>
          {paid ? "আপনার পেমেন্ট তথ্য যাচাইয়ের জন্য পাঠানো হয়েছে। যাচাই হলে SMS-এ কনফার্মেশন পাবেন।" : "আপনার অর্ডারটি গ্রহণ করা হয়েছে। শীঘ্রই কনফার্মেশন পাবেন।"}
        </Text>
        <Text size={17} weight="bold" selectable style={{ marginTop: 8 }}>
          #{orderNumber}
        </Text>
      </View>
      <View style={{ gap: 12 }}>
        <Button title="ইনভয়েস ডাউনলোড করুন" icon="download-outline" onPress={() => downloadInvoice(orderNumber)} />
        <Button title="Track Order" variant="soft" arrow onPress={() => router.replace({ pathname: "/order/[orderNumber]", params: { orderNumber } })} />
        <Button title="Continue Shopping" variant="outline" onPress={() => router.dismissTo("/")} />
      </View>
    </View>
  );
}

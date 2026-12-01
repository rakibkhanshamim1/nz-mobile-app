import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/lib/theme";
import { cartCount, useCart } from "@/store/cart";
import { Text } from "./Text";

export const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

export function IconButton({
  icon,
  onPress,
  label,
  size = 23,
  badge,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  label: string;
  size?: number;
  badge?: number;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => ({ width: 38, height: 38, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.5 : 1 })}
    >
      <Ionicons name={icon} size={size} color={t.text} />
      {badge ? <Badge count={badge} /> : null}
    </Pressable>
  );
}

export function Badge({ count }: { count: number }) {
  const t = useTheme();
  return (
    <View
      style={{
        position: "absolute",
        top: 1,
        right: 0,
        minWidth: 17,
        height: 17,
        paddingHorizontal: 3,
        borderRadius: 9,
        backgroundColor: t.primary,
        borderWidth: 1.5,
        borderColor: t.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text size={9} weight="bold" color={t.onPrimary} style={{ lineHeight: 12 }}>
        {count > 99 ? "99+" : count}
      </Text>
    </View>
  );
}

export function CartButton() {
  const count = useCart((s) => cartCount(s.items));
  return <IconButton icon="cart-outline" label="Cart" badge={count} onPress={() => router.navigate("/cart")} />;
}

export function Header({
  title,
  left,
  right,
  back = true,
}: {
  title?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  back?: boolean;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: t.bg }}>
      <View style={{ height: 56, flexDirection: "row", alignItems: "center", paddingHorizontal: 10 }}>
        {/* The title is centred on the screen, whatever sits on either side */}
        <View style={{ position: "absolute", left: 90, right: 90, pointerEvents: "none" }}>
          <Text size={17} weight="bold" center numberOfLines={1}>
            {title}
          </Text>
        </View>
        {left ?? (back ? <IconButton icon="chevron-back" label="Back" size={25} onPress={goBack} /> : null)}
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: "row" }}>{right}</View>
      </View>
    </View>
  );
}

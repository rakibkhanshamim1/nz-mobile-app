import { Pressable, View } from "react-native";
import { router } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/lib/theme";
import { cartCount, useCart } from "@/store/cart";
import { Text } from "./ui/Text";
import { Badge } from "./ui/Header";

type Icon = keyof typeof Ionicons.glyphMap;

const TABS: { route: string; href: "/" | "/categories" | "/cart" | "/orders" | "/account"; label: string; icon: Icon; active: Icon }[] = [
  { route: "index", href: "/", label: "Home", icon: "home-outline", active: "home" },
  { route: "categories", href: "/categories", label: "Categories", icon: "grid-outline", active: "grid" },
  { route: "cart", href: "/cart", label: "Cart", icon: "cart-outline", active: "cart" },
  { route: "orders", href: "/orders", label: "Orders", icon: "clipboard-outline", active: "clipboard" },
  { route: "account", href: "/account", label: "Account", icon: "person-outline", active: "person" },
];

export function TabBar({ state }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const count = useCart((s) => cartCount(s.items));
  const current = state.routes[state.index]?.name;
  // The product list belongs to the Categories tab
  const selected = current === "shop" ? "categories" : current;

  return (
    <View style={{ flexDirection: "row", backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.line, paddingBottom: Math.max(insets.bottom, 8), paddingTop: 8 }}>
      {TABS.map((tab) => {
        const focused = selected === tab.route;
        return (
          <Pressable
            key={tab.route}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            onPress={() => router.navigate(tab.href)}
            style={{ flex: 1, alignItems: "center", gap: 3 }}
          >
            <View style={{ width: 36, height: 27, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name={focused ? tab.active : tab.icon} size={23} color={focused ? t.text : t.mute} />
              {tab.route === "cart" && count > 0 ? <Badge count={count} /> : null}
            </View>
            <Text size={10.5} weight={focused ? "bold" : "medium"} mute={!focused}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

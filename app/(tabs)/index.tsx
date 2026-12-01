import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, radius, space } from "@/lib/theme";
import { useCategories, useHome } from "@/lib/queries";
import { Header, IconButton, CartButton } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { ErrorState, Skeleton } from "@/components/ui/States";
import { Sheet } from "@/components/ui/Sheet";
import { MenuRow } from "@/components/ui/Bits";
import { GridSkeleton, ProductGrid } from "@/components/ProductCard";
import { HeroCarousel } from "@/components/HeroCarousel";
import type { ProductCardData } from "@/lib/types";

function Section({ title, products }: { title: string; products: ProductCardData[] }) {
  return (
    <View style={{ paddingHorizontal: space, gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text size={17} weight="bold">
          {title}
        </Text>
        <Pressable hitSlop={10} onPress={() => router.navigate("/shop")} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text size={13} weight="semibold">
            See All
          </Text>
          <Ionicons name="arrow-forward" size={14} color={useTheme().text} />
        </Pressable>
      </View>
      <ProductGrid products={products} />
    </View>
  );
}

export default function Home() {
  const t = useTheme();
  const home = useHome();
  const categories = useCategories();
  const [menu, setMenu] = useState(false);
  const [pulling, setPulling] = useState(false);

  const go = (action: () => void) => {
    setMenu(false);
    action();
  };

  const refresh = async () => {
    setPulling(true);
    await Promise.all([home.refetch(), categories.refetch()]);
    setPulling(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="NEESHANZ" left={<IconButton icon="menu" label="Menu" size={27} onPress={() => setMenu(true)} />} right={<CartButton />} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={t.text} colors={["#000"]} />}
        contentContainerStyle={{ gap: 20, paddingBottom: 24 }}
      >
        <Pressable
          accessibilityRole="search"
          onPress={() => router.push("/search")}
          style={{ marginHorizontal: space, height: 46, borderRadius: radius.pill, backgroundColor: t.card, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 10 }}
        >
          <Ionicons name="search-outline" size={19} color={t.mute} />
          <Text mute>Search products...</Text>
        </Pressable>

        {home.data?.maintenance ? (
          <View style={{ marginHorizontal: space, borderWidth: 1.2, borderColor: t.text, borderRadius: radius.md, padding: 14 }}>
            <Text weight="medium">{home.data.maintenance}</Text>
          </View>
        ) : null}

        {home.isPending ? (
          <View style={{ paddingHorizontal: space, gap: 20 }}>
            <Skeleton style={{ height: 180 }} />
            <GridSkeleton />
          </View>
        ) : home.data ? (
          <>
            <HeroCarousel data={home.data} />
            <Section title="Popular Products" products={home.data.popular.slice(0, 6)} />
            <Section title="New Arrivals" products={home.data.newArrivals.slice(0, 6)} />
          </>
        ) : (
          <ErrorState error={home.error} retry={refresh} />
        )}
      </ScrollView>

      <Sheet visible={menu} title="Menu" onClose={() => setMenu(false)}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20 }}>
          <MenuRow icon="bag-handle-outline" label="All Products" onPress={() => go(() => router.navigate("/shop"))} />
          <MenuRow icon="grid-outline" label="Categories" onPress={() => go(() => router.navigate("/categories"))} />
          <MenuRow icon="heart-outline" label="Wishlist" onPress={() => go(() => router.push("/wishlist"))} />
          <MenuRow icon="locate-outline" label="Track Order" onPress={() => go(() => router.push("/track"))} />
          <MenuRow icon="contrast-outline" label="Appearance" onPress={() => go(() => router.push("/settings"))} />
          <MenuRow icon="help-circle-outline" label="Help & Support" onPress={() => go(() => router.push("/help"))} />
        </ScrollView>
      </Sheet>
    </View>
  );
}

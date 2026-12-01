import { Pressable, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, radius, space } from "@/lib/theme";
import { imageUri } from "@/lib/config";
import { useWishlist } from "@/store/wishlist";
import type { ProductCardData } from "@/lib/types";
import { Text } from "./ui/Text";
import { Price } from "./ui/Bits";
import { Skeleton } from "./ui/States";

export const GRID_GAP = 12;

export function useCardWidth() {
  const { width } = useWindowDimensions();
  return Math.floor((width - space * 2 - GRID_GAP) / 2);
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const t = useTheme();
  const width = useCardWidth();
  const saved = useWishlist((s) => s.slugs.includes(product.slug));
  const toggle = useWishlist((s) => s.toggle);
  const soldOut = product.stock !== undefined && product.stock <= 0;

  return (
    <View style={{ width, borderRadius: radius.md, backgroundColor: t.raised, borderWidth: 1, borderColor: t.line, overflow: "hidden" }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={product.name}
        onPress={() => router.push({ pathname: "/product/[slug]", params: { slug: product.slug } })}
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
      >
        <View style={{ aspectRatio: 1, backgroundColor: t.card }}>
          <Image source={imageUri(product.image)} style={{ flex: 1 }} contentFit="cover" transition={200} recyclingKey={product._id} />
          {soldOut && (
            <View style={{ position: "absolute", left: 8, bottom: 8, backgroundColor: "#000", borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
              <Text size={11} weight="semibold" color="#FFF">
                Sold out
              </Text>
            </View>
          )}
        </View>
        <View style={{ padding: 10, gap: 4 }}>
          <Text size={13} weight="semibold" numberOfLines={2} style={{ minHeight: 36 }}>
            {product.name}
          </Text>
          <Price sale={product.salePrice} regular={product.regularPrice} />
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={saved ? "Remove from wishlist" : "Add to wishlist"}
        hitSlop={8}
        onPress={() => toggle(product.slug)}
        style={{ position: "absolute", top: 8, right: 8, width: 30, height: 30, borderRadius: 15, backgroundColor: t.bg, alignItems: "center", justifyContent: "center" }}
      >
        <Ionicons name={saved ? "heart" : "heart-outline"} size={18} color={t.text} />
      </Pressable>
    </View>
  );
}

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: GRID_GAP }}>
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </View>
  );
}

export function GridSkeleton() {
  const width = useCardWidth();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: GRID_GAP }}>
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} style={{ width, height: width + 70 }} />
      ))}
    </View>
  );
}

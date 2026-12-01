import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { space } from "@/lib/theme";
import { useWishlist } from "@/store/wishlist";
import { Header } from "@/components/ui/Header";
import { Empty, ErrorState } from "@/components/ui/States";
import { GridSkeleton, ProductGrid } from "@/components/ProductCard";

export default function Wishlist() {
  const slugs = useWishlist((s) => s.slugs);
  const query = useQuery({
    queryKey: ["products", "wishlist", slugs],
    queryFn: () => api.products({ slugs: slugs.join(","), limit: 40 }),
    enabled: slugs.length > 0,
    placeholderData: keepPreviousData,
  });
  const products = (query.data?.products ?? []).filter((p) => slugs.includes(p.slug));

  return (
    <View style={{ flex: 1 }}>
      <Header title="Wishlist" />
      {!slugs.length || (query.data && !products.length) ? (
        <Empty icon="heart-outline" title="Your wishlist is empty" message="Tap the heart on a product to save it here." action="Browse Products" onAction={() => router.navigate("/shop")} />
      ) : query.error && !query.data ? (
        <ErrorState error={query.error} retry={query.refetch} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: space }}>
          {query.data ? <ProductGrid products={products} /> : <GridSkeleton />}
        </ScrollView>
      )}
    </View>
  );
}

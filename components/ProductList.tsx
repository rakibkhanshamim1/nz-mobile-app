import { ActivityIndicator, FlatList, RefreshControl, View } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useTheme, space } from "@/lib/theme";
import { GRID_GAP, GridSkeleton, ProductCard } from "./ProductCard";
import { Empty, ErrorState } from "./ui/States";

/** Endless two-column product list for the shop and search screens. */
export function ProductList({ params }: { params: Record<string, string | number | undefined> }) {
  const t = useTheme();
  const list = useInfiniteQuery({
    queryKey: ["products", params],
    queryFn: ({ pageParam }) => api.products({ ...params, page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.pages ? last.page + 1 : undefined),
  });

  if (list.isPending)
    return (
      <View style={{ padding: space }}>
        <GridSkeleton />
      </View>
    );
  if (!list.data) return <ErrorState error={list.error} retry={list.refetch} />;

  const products = list.data.pages.flatMap((p) => p.products);
  if (!products.length) return <Empty icon="search-outline" title="No products found" message="Try another category or search word." />;

  return (
    <FlatList
      data={products}
      keyExtractor={(p) => p._id}
      numColumns={2}
      showsVerticalScrollIndicator={false}
      keyboardDismissMode="on-drag"
      columnWrapperStyle={{ gap: GRID_GAP }}
      contentContainerStyle={{ padding: space, paddingTop: 8, gap: GRID_GAP }}
      renderItem={({ item }) => <ProductCard product={item} />}
      onEndReachedThreshold={0.6}
      onEndReached={() => {
        if (list.hasNextPage && !list.isFetchingNextPage) list.fetchNextPage();
      }}
      refreshControl={
        <RefreshControl refreshing={list.isRefetching && !list.isFetchingNextPage} onRefresh={() => void list.refetch()} tintColor={t.text} colors={["#000"]} />
      }
      ListFooterComponent={list.isFetchingNextPage ? <ActivityIndicator color={t.text} style={{ padding: 16 }} /> : undefined}
    />
  );
}

import { Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { useTheme, radius, space } from "@/lib/theme";
import { useCategories } from "@/lib/queries";
import { Header, IconButton } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { ErrorState, Skeleton } from "@/components/ui/States";
import { CategoryIcon, Garment, garmentOf } from "@/components/CategoryIcon";
import { GRID_GAP, useCardWidth } from "@/components/ProductCard";

function Tile({ name, icon, count, onPress }: { name: string; icon: Garment; count?: number; onPress: () => void }) {
  const t = useTheme();
  const width = useCardWidth();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ width, minHeight: 132, borderRadius: radius.md, backgroundColor: t.card, alignItems: "center", justifyContent: "center", padding: 12, gap: 8, opacity: pressed ? 0.6 : 1 })}
    >
      <CategoryIcon type={icon} color={t.text} />
      <View>
        <Text size={13} weight="semibold" center numberOfLines={2}>
          {name}
        </Text>
        {count !== undefined && (
          <Text size={11} mute center>
            {count} items
          </Text>
        )}
      </View>
    </Pressable>
  );
}

export default function Categories() {
  const categories = useCategories();
  const width = useCardWidth();
  const open = (params: Record<string, string>) =>
    router.navigate({ pathname: "/shop", params: { category: "", sale: "", ...params } });

  return (
    <View style={{ flex: 1 }}>
      <Header title="Categories" right={<IconButton icon="search-outline" label="Search" onPress={() => router.push("/search")} />} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", gap: GRID_GAP, padding: space, paddingTop: 8 }}>
        {categories.isPending ? (
          [0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} style={{ width, height: 132 }} />)
        ) : categories.data ? (
          <>
            <Tile name="All Products" icon="all" onPress={() => open({})} />
            {categories.data.categories
              .filter((c) => c.count > 0)
              .map((c) => (
                <Tile key={c.id} name={c.name} icon={garmentOf(c.name)} count={c.count} onPress={() => open({ category: c.filter })} />
              ))}
            {categories.data.saleCount > 0 && (
              <Tile name="Sale" icon="sale" count={categories.data.saleCount} onPress={() => open({ sale: "1" })} />
            )}
          </>
        ) : (
          <ErrorState error={categories.error} retry={categories.refetch} />
        )}
      </ScrollView>
    </View>
  );
}

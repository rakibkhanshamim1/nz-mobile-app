import { useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme, space } from "@/lib/theme";
import { useCategories } from "@/lib/queries";
import { Header, IconButton } from "@/components/ui/Header";
import { Sheet } from "@/components/ui/Sheet";
import { Chip, Radio } from "@/components/ui/Bits";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { ProductList } from "@/components/ProductList";

const SORTS = [
  { id: "newest", label: "Newest first" },
  { id: "price_asc", label: "Price: low to high" },
  { id: "price_desc", label: "Price: high to low" },
  { id: "discount", label: "Biggest discount" },
];

export default function Shop() {
  const t = useTheme();
  const { category = "", sale = "" } = useLocalSearchParams<{ category?: string; sale?: string }>();
  const categories = useCategories();
  const [sort, setSort] = useState("newest");
  const [inStock, setInStock] = useState(false);
  const [filters, setFilters] = useState(false);
  const chips = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const select = (next: { category: string; sale: string }) => router.setParams(next);
  const shown = (categories.data?.categories ?? []).filter((c) => c.count > 0);

  const option = (label: string, selected: boolean, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected }} style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <Radio selected={selected} />
      <Text size={15} weight={selected ? "semibold" : "regular"}>
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View style={{ flex: 1 }}>
      <Header
        title={sale ? "Sale" : "All Products"}
        right={
          <>
            <IconButton icon="search-outline" label="Search" onPress={() => router.push("/search")} />
            <IconButton icon="options-outline" label="Sort and filter" onPress={() => setFilters(true)} />
          </>
        }
      />
      <View>
        <ScrollView ref={chips} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: space, paddingVertical: 6 }}>
          <Chip label="All" selected={!category && !sale} onPress={() => select({ category: "", sale: "" })} />
          {shown.map((c) => (
            <View
              key={c.id}
              onLayout={(e) => {
                if (category === c.filter) chips.current?.scrollTo({ x: e.nativeEvent.layout.x - space, animated: false });
              }}
            >
              <Chip label={c.name} selected={category === c.filter} onPress={() => select({ category: c.filter, sale: "" })} />
            </View>
          ))}
          <Chip label="Sale" selected={Boolean(sale)} onPress={() => select({ category: "", sale: "1" })} />
        </ScrollView>
      </View>
      <ProductList params={{ category, sale, sort, inStock: inStock ? "1" : undefined }} />

      <Sheet visible={filters} title="Sort & Filter" onClose={() => setFilters(false)}>
        <View style={{ paddingHorizontal: 20 }}>
          {SORTS.map((s) => option(s.label, sort === s.id, () => setSort(s.id)))}
          <View style={{ flexDirection: "row", gap: 8, paddingVertical: 16 }}>
            <Chip label="All items" selected={!inStock} onPress={() => setInStock(false)} />
            <Chip label="In stock only" selected={inStock} onPress={() => setInStock(true)} />
          </View>
          <Button title="Show products" onPress={() => setFilters(false)} />
        </View>
      </Sheet>
    </View>
  );
}

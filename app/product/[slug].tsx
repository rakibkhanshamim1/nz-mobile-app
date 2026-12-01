import { useState } from "react";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/lib/api";
import { imageUri } from "@/lib/config";
import { htmlToLines } from "@/lib/format";
import { useTheme, radius, space } from "@/lib/theme";
import { useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { toast } from "@/store/toast";
import { Header, IconButton, CartButton } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { Chip, Divider, Price } from "@/components/ui/Bits";
import { ErrorState, Skeleton } from "@/components/ui/States";
import { Sheet } from "@/components/ui/Sheet";
import { QuantityStepper } from "@/components/QuantityStepper";
import { ProductGrid } from "@/components/ProductCard";
import type { CartItem, Product } from "@/lib/types";

export default function ProductScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const query = useQuery({ queryKey: ["product", slug], queryFn: () => api.product(slug) });
  const saved = useWishlist((s) => s.slugs.includes(slug));
  const toggle = useWishlist((s) => s.toggle);

  return (
    <View style={{ flex: 1 }}>
      <Header
        right={
          <>
            <IconButton icon={saved ? "heart" : "heart-outline"} label="Wishlist" onPress={() => toggle(slug)} />
            <CartButton />
          </>
        }
      />
      {query.isPending ? (
        <View style={{ padding: space, gap: 14 }}>
          <Skeleton style={{ aspectRatio: 1 }} />
          <Skeleton style={{ height: 24, width: "75%" }} />
          <Skeleton style={{ height: 22, width: "40%" }} />
        </View>
      ) : query.data ? (
        <Details key={query.data._id} product={query.data} />
      ) : (
        <ErrorState error={query.error} retry={query.refetch} />
      )}
    </View>
  );
}

function Details({ product }: { product: Product }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { add, setBuyNow } = useCart();
  const [color, setColor] = useState(product.colors[0]?.name);
  const onlySize = product.sizes.length === 1 && product.sizes[0].stock > 0 ? product.sizes[0].label : undefined;
  const [size, setSize] = useState<string | undefined>(onlySize);
  const [quantity, setQuantity] = useState(1);
  const [page, setPage] = useState(0);
  const [chart, setChart] = useState(false);

  const colorImages = product.colors.find((c) => c.name === color)?.images;
  const images = colorImages?.length ? colorImages : product.images;
  const available = size ? (product.sizes.find((s) => s.label === size)?.stock ?? 0) : product.stock;
  const soldOut = product.stock <= 0 || (product.sizes.length > 0 && product.sizes.every((s) => s.stock <= 0));
  const description = htmlToLines(product.descriptionHtml || product.description);

  const item = (): CartItem | null => {
    if (product.sizes.length && !size) {
      toast("সাইজ বাছাই করুন");
      return null;
    }
    return {
      productId: product._id,
      slug: product.slug,
      name: product.name,
      image: images[0] ?? "",
      size,
      color,
      quantity: Math.min(quantity, Math.max(1, available)),
      unitPrice: product.salePrice,
    };
  };

  const addToCart = () => {
    const i = item();
    if (!i) return;
    add(i);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    toast("Added to cart");
  };

  const buy = () => {
    const i = item();
    if (!i) return;
    setBuyNow(i);
    router.push({ pathname: "/checkout", params: { mode: "buynow" } });
  };

  const heading = (title: string) => (
    <Text size={16} weight="bold">
      {title}
    </Text>
  );

  return (
    <>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
        <ScrollView
          key={color}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        >
          {images.map((uri) => (
            <View key={uri} style={{ width, height: width, backgroundColor: t.card }}>
              <Image source={imageUri(uri)} style={{ flex: 1 }} contentFit="contain" transition={200} />
            </View>
          ))}
        </ScrollView>
        {images.length > 1 && (
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, paddingTop: 12 }}>
            {images.map((uri, i) => (
              <View key={uri} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: i === page ? t.text : t.line }} />
            ))}
          </View>
        )}

        <View style={{ padding: space, gap: 18 }}>
          <View style={{ gap: 8 }}>
            {product.category ? (
              <Text size={12} weight="medium" mute>
                {product.category.name}
              </Text>
            ) : null}
            <Text size={22} weight="bold">
              {product.name}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Price sale={product.salePrice} regular={product.regularPrice} size={22} />
              {product.discount > 0 && (
                <View style={{ backgroundColor: t.primary, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 2 }}>
                  <Text size={12} weight="bold" color={t.onPrimary}>
                    -{product.discount}%
                  </Text>
                </View>
              )}
            </View>
            {product.reviewSummary.total > 0 && (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                <Ionicons name="star" size={15} color={t.text} />
                <Text size={13} weight="semibold">
                  {product.reviewSummary.average}
                </Text>
                <Text size={13} mute>
                  ({product.reviewSummary.total} reviews)
                </Text>
              </View>
            )}
          </View>

          {product.colors.length > 0 && (
            <View style={{ gap: 10 }}>
              {heading(`Colour: ${color}`)}
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {product.colors.map((c) => (
                  <Chip
                    key={c.name}
                    label={c.name}
                    selected={c.name === color}
                    onPress={() => {
                      setColor(c.name);
                      setPage(0);
                    }}
                  />
                ))}
              </View>
            </View>
          )}

          {product.sizes.length > 0 && (
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                {heading("Select Size")}
                {product.sizeChart && (
                  <Pressable hitSlop={10} onPress={() => setChart(true)}>
                    <Text size={13} weight="semibold" style={{ textDecorationLine: "underline" }}>
                      Size Chart
                    </Text>
                  </Pressable>
                )}
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {product.sizes.map((s) => (
                  <Chip
                    key={s.label}
                    label={s.label}
                    selected={s.label === size}
                    disabled={s.stock <= 0}
                    onPress={() => {
                      setSize(s.label);
                      setQuantity((q) => Math.min(q, s.stock));
                    }}
                  />
                ))}
              </View>
            </View>
          )}

          {!soldOut && (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              {heading("Quantity")}
              <QuantityStepper value={quantity} max={available} onChange={setQuantity} />
            </View>
          )}

          {description.length > 0 && (
            <>
              <Divider />
              <View style={{ gap: 8 }}>
                {heading("Description")}
                {description.map((line, i) => (
                  <View key={i} style={{ flexDirection: "row", gap: 8 }}>
                    {line.bullet && <Text mute>•</Text>}
                    <Text mute style={{ flex: 1, lineHeight: 22 }}>
                      {line.text}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {(product.highlights.length > 0 || product.fabric || product.care) && (
            <View style={{ gap: 8 }}>
              {heading("Details")}
              {[...product.highlights, product.fabric && `Fabric: ${product.fabric}`, product.care && `Care: ${product.care}`]
                .filter(Boolean)
                .map((d) => (
                  <View key={d as string} style={{ flexDirection: "row", gap: 8 }}>
                    <Ionicons name="checkmark" size={17} color={t.text} />
                    <Text mute style={{ flex: 1 }}>
                      {d}
                    </Text>
                  </View>
                ))}
            </View>
          )}

          {product.reviews.length > 0 && (
            <>
              <Divider />
              <View style={{ gap: 12 }}>
                {heading("Reviews")}
                {product.reviews.map((r) => (
                  <View key={r.id} style={{ backgroundColor: t.card, borderRadius: radius.md, padding: 14, gap: 6 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                      <Text weight="semibold">
                        {r.customerName}
                        {r.isVerifiedPurchase ? "  ✓" : ""}
                      </Text>
                      <View style={{ flexDirection: "row" }}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Ionicons key={n} name={n <= r.rating ? "star" : "star-outline"} size={13} color={t.text} />
                        ))}
                      </View>
                    </View>
                    <Text mute>{r.comment}</Text>
                    {r.storeReply ? (
                      <Text size={13} weight="medium">
                        Neeshanz: {r.storeReply}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            </>
          )}

          {product.related.length > 0 && (
            <>
              <Divider />
              <View style={{ gap: 12 }}>
                {heading("You may also like")}
                <ProductGrid products={product.related} />
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: space, paddingTop: 12, paddingBottom: Math.max(insets.bottom, 14), borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }}>
        {soldOut ? (
          <Button title="Sold Out" disabled onPress={() => {}} style={{ flex: 1 }} />
        ) : (
          <>
            <Button title="Add to Cart" variant="outline" icon="cart-outline" onPress={addToCart} style={{ flex: 1 }} />
            <Button title="Buy Now" arrow onPress={buy} style={{ flex: 1 }} />
          </>
        )}
      </View>

      <Sheet visible={chart} title={`Size Chart (${product.sizeChart?.unit ?? ""})`} onClose={() => setChart(false)}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20 }}>
          {[{ size: "Size", chest: "Chest", length: "Length", sleeve: "Sleeve" }, ...(product.sizeChart?.rows ?? [])].map((row, i) => (
            <View key={row.size} style={{ flexDirection: "row", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: t.line }}>
              {[row.size, row.chest, row.length, row.sleeve].map((cell, j) => (
                <Text key={j} center weight={i === 0 || j === 0 ? "bold" : "regular"} style={{ flex: 1 }}>
                  {cell ?? "—"}
                </Text>
              ))}
            </View>
          ))}
        </ScrollView>
      </Sheet>
    </>
  );
}

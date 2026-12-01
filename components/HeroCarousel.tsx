import { useState } from "react";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useTheme, radius, space } from "@/lib/theme";
import { imageUri } from "@/lib/config";
import { money } from "@/lib/format";
import type { HomeData } from "@/lib/types";
import { Text } from "./ui/Text";
import { Button } from "./ui/Button";

interface Slide {
  key: string;
  eyebrow: string;
  title: string;
  button: string;
  image?: string;
  open: () => void;
}

function slidesOf(data: HomeData): Slide[] {
  const shop = () => router.navigate("/shop");
  const openProduct = (slug: string) => router.push({ pathname: "/product/[slug]", params: { slug } });
  const images = data.popular.map((p) => p.image);
  const slides: Slide[] = data.events.map((e, i) => {
    const slug = e.productSlugs[0];
    return {
      key: e.id,
      eyebrow: e.badge,
      title: e.title,
      button: e.buttonText || "Shop Now",
      image: data.popular.find((p) => p.slug === slug)?.image ?? images[i],
      open: () => (slug ? openProduct(slug) : shop()),
    };
  });
  if (data.saleBanner) {
    const b = data.saleBanner;
    slides.push({ key: "sale", eyebrow: b.badge, title: b.title, button: b.buttonText || "Shop Now", image: images[slides.length], open: shop });
  }
  data.popular.slice(0, Math.max(0, 5 - slides.length)).forEach((p) =>
    slides.push({
      key: p._id,
      eyebrow: money(p.salePrice),
      title: p.name,
      button: "Shop Now",
      image: p.image,
      open: () => openProduct(p.slug),
    }),
  );
  return slides;
}

export function HeroCarousel({ data }: { data: HomeData }) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const slides = slidesOf(data);
  const cardWidth = width - space * 2;
  if (!slides.length) return null;

  return (
    <View style={{ gap: 12 }}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {slides.map((s) => (
          <View key={s.key} style={{ width, paddingHorizontal: space }}>
            <Pressable onPress={s.open} style={{ width: cardWidth, height: 180, flexDirection: "row", backgroundColor: t.card, borderRadius: radius.lg, overflow: "hidden" }}>
              <View style={{ flex: 1.15, padding: 16, justifyContent: "center", gap: 7 }}>
                {s.eyebrow ? (
                  <Text size={12} weight="medium" numberOfLines={1}>
                    {s.eyebrow}
                  </Text>
                ) : null}
                <Text size={19} weight="heavy" numberOfLines={3} style={{ lineHeight: 25 }}>
                  {s.title}
                </Text>
                <Button small arrow title={s.button} onPress={s.open} style={{ alignSelf: "flex-start", maxWidth: "100%", marginTop: 2 }} />
              </View>
              <Image source={imageUri(s.image)} style={{ flex: 1 }} contentFit="cover" transition={250} />
            </Pressable>
          </View>
        ))}
      </ScrollView>
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 6 }}>
        {slides.map((s, i) => (
          <View key={s.key} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: i === page ? t.text : t.line }} />
        ))}
      </View>
    </View>
  );
}

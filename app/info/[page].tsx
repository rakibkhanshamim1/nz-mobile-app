import { Linking, ScrollView, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { space } from "@/lib/theme";
import { Header } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { Empty, ErrorState, Skeleton } from "@/components/ui/States";

const PAGES: Record<string, { title: string; web: string }> = {
  about: { title: "About Neeshanz", web: "about" },
  delivery: { title: "Delivery & Exchange", web: "return-policy" },
  "return-policy": { title: "Return Policy", web: "return-policy" },
  faq: { title: "FAQ", web: "faq" },
  privacy: { title: "Privacy Policy", web: "privacy-policy" },
  terms: { title: "Terms & Conditions", web: "terms-and-conditions" },
};

export default function Info() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const info = PAGES[page] ?? { title: "Information", web: "" };
  const query = useQuery({ queryKey: ["content", page], queryFn: () => api.content(page) });
  return (
    <View style={{ flex: 1 }}>
      <Header title={info.title} />
      {query.isPending ? (
        <View style={{ padding: space, gap: 14 }}>
          <Skeleton style={{ height: 80 }} />
          <Skeleton style={{ height: 160 }} />
        </View>
      ) : !query.data ? (
        <ErrorState error={query.error} retry={query.refetch} />
      ) : !query.data.sections.length ? (
        <Empty icon="document-text-outline" title={info.title} message="বিস্তারিত আমাদের ওয়েবসাইটে দেখুন।" action="Open website" onAction={() => Linking.openURL(`https://neeshanz.com/${info.web}`)} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: space, gap: 20, paddingBottom: 40 }}>
          {query.data.sections.map((s, i) => (
            <View key={i} style={{ gap: 6 }}>
              {s.title ? (
                <Text size={17} weight="bold">
                  {s.title}
                </Text>
              ) : null}
              <Text mute style={{ lineHeight: 23 }}>
                {s.body}
              </Text>
            </View>
          ))}
          <Button title="Open website" variant="soft" onPress={() => Linking.openURL(`https://neeshanz.com/${info.web}`)} />
        </ScrollView>
      )}
    </View>
  );
}

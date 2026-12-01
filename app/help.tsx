import { Linking, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { useHome } from "@/lib/queries";
import { space } from "@/lib/theme";
import { toast } from "@/store/toast";
import { Header } from "@/components/ui/Header";
import { Text } from "@/components/ui/Text";
import { MenuRow } from "@/components/ui/Bits";

const PAGES = [
  { page: "delivery", label: "Delivery & Exchange", icon: "car-outline" },
  { page: "return-policy", label: "Return Policy", icon: "refresh-outline" },
  { page: "faq", label: "FAQ", icon: "help-outline" },
  { page: "privacy", label: "Privacy Policy", icon: "shield-outline" },
  { page: "terms", label: "Terms & Conditions", icon: "document-text-outline" },
] as const;

const open = (url: string) => Linking.openURL(url).catch(() => toast("খোলা যায়নি"));

export default function Help() {
  const store = useHome().data?.store;
  const whatsapp = store?.whatsapp.replace(/\D/g, "").replace(/^0/, "880");
  return (
    <View style={{ flex: 1 }}>
      <Header title="Help & Support" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space, paddingBottom: 30 }}>
        {store?.phone ? <MenuRow icon="call-outline" label="Call us" value={store.phone} onPress={() => open(`tel:${store.phone}`)} /> : null}
        {whatsapp ? <MenuRow icon="logo-whatsapp" label="WhatsApp" onPress={() => open(`https://wa.me/${whatsapp}`)} /> : null}
        {store?.email ? <MenuRow icon="mail-outline" label="Email us" onPress={() => open(`mailto:${store.email}`)} /> : null}
        {store?.facebook.startsWith("https://") ? <MenuRow icon="logo-facebook" label="Facebook" onPress={() => open(store.facebook)} /> : null}
        {store?.instagram.startsWith("https://") ? <MenuRow icon="logo-instagram" label="Instagram" onPress={() => open(store.instagram)} /> : null}
        {PAGES.map((p) => (
          <MenuRow key={p.page} icon={p.icon} label={p.label} onPress={() => router.push({ pathname: "/info/[page]", params: { page: p.page } })} />
        ))}
        {store?.address ? (
          <Text mute center style={{ marginTop: 24 }}>
            {store.address}
            {store.businessHours ? `\n${store.businessHours}` : ""}
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

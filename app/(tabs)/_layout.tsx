import { Redirect } from "expo-router";
import Tabs from "expo-router/js-tabs";
import { useTheme } from "@/lib/theme";
import { useSettings } from "@/store/settings";
import { TabBar } from "@/components/TabBar";

export default function TabsLayout() {
  const t = useTheme();
  const onboarded = useSettings((s) => s.onboarded);
  if (!onboarded) return <Redirect href="/welcome" />;

  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} backBehavior="history" screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.bg } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="cart" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="account" />
      <Tabs.Screen name="shop" />
    </Tabs>
  );
}

import { View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSettings } from "@/store/settings";
import { Text } from "@/components/ui/Text";
import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { radius } from "@/lib/theme";

/** Always black, in both themes. Shown once; logging in is optional. */
export default function Welcome() {
  const insets = useSafeAreaInsets();
  const finish = useSettings((s) => s.finishOnboarding);

  const enter = (login: boolean) => {
    finish();
    router.replace("/");
    if (login) router.push("/login");
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#000", paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20, paddingHorizontal: 24 }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, minHeight: 160, borderRadius: 28, overflow: "hidden", backgroundColor: "#0E0E0E" }}>
        <Image source={require("@/assets/welcome.jpg")} style={{ flex: 1 }} contentFit="cover" />
      </View>

      <View style={{ alignItems: "center", paddingTop: 20, gap: 2 }}>
        <Image source={require("@/assets/logo-mark.png")} style={{ width: 52, height: 56 }} contentFit="contain" />
        <Text size={32} weight="heavy" color="#FFF" style={{ letterSpacing: 0.5 }}>
          NEESHANZ
        </Text>
        <Text size={14} color="#BDBDBD">
          Next Level Tees
        </Text>
        <Text size={22} weight="semibold" center color="#FFF" style={{ marginTop: 20, lineHeight: 30 }}>
          {"Shop Smart.\nWear Better."}
        </Text>
      </View>

      <View style={{ gap: 12, marginTop: 24 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => enter(false)}
          style={({ pressed }) => ({ height: 52, borderRadius: radius.pill, backgroundColor: "#FFF", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, opacity: pressed ? 0.75 : 1 })}
        >
          <Text weight="semibold" size={15} color="#000">
            Get Started
          </Text>
          <Ionicons name="arrow-forward" size={18} color="#000" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => enter(true)}
          style={({ pressed }) => ({ height: 52, borderRadius: radius.pill, borderWidth: 1.2, borderColor: "#FFF", alignItems: "center", justifyContent: "center", opacity: pressed ? 0.6 : 1 })}
        >
          <Text weight="semibold" size={15} color="#FFF">
            Login
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

import { useEffect } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme, radius } from "@/lib/theme";
import { useToast } from "@/store/toast";
import { Text } from "./Text";

export function Toast() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { message, id, hide } = useToast();
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(hide, 2800);
    return () => clearTimeout(timer);
  }, [message, id, hide]);
  if (!message) return null;
  return (
    <View style={{ position: "absolute", left: 20, right: 20, top: insets.top + 8, alignItems: "center", pointerEvents: "none" }}>
      <View accessibilityLiveRegion="polite" style={{ backgroundColor: t.primary, borderRadius: radius.md, paddingHorizontal: 18, paddingVertical: 12 }}>
        <Text weight="medium" center color={t.onPrimary}>
          {message}
        </Text>
      </View>
    </View>
  );
}

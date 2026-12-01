import { ActivityIndicator, Pressable, StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { radius, useTheme } from "@/lib/theme";
import { Text } from "./Text";

interface Props {
  title: string;
  onPress: () => void;
  variant?: "solid" | "outline" | "soft";
  arrow?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ title, onPress, variant = "solid", arrow, icon, loading, disabled, small, style }: Props) {
  const t = useTheme();
  const solid = variant === "solid";
  const fg = solid ? t.onPrimary : t.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: small ? 38 : 52,
          paddingHorizontal: small ? 16 : 22,
          borderRadius: radius.pill,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          backgroundColor: solid ? t.primary : variant === "soft" ? t.card : "transparent",
          borderWidth: variant === "outline" ? 1.2 : 0,
          borderColor: t.text,
          opacity: disabled ? 0.35 : pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={small ? 16 : 19} color={fg} />}
          <Text weight="semibold" size={small ? 13 : 15} color={fg}>
            {title}
          </Text>
          {arrow && <Ionicons name="arrow-forward" size={small ? 15 : 18} color={fg} />}
        </>
      )}
    </Pressable>
  );
}

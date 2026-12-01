import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, radius } from "@/lib/theme";
import { MAX_QTY } from "@/store/cart";
import { Text } from "./ui/Text";

export function QuantityStepper({ value, max = MAX_QTY, onChange }: { value: number; max?: number; onChange: (v: number) => void }) {
  const t = useTheme();
  const button = (icon: "remove" | "add", next: number, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={icon === "add" ? "Increase quantity" : "Decrease quantity"}
      disabled={disabled}
      hitSlop={6}
      onPress={() => onChange(next)}
      style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.3 : 1 }}
    >
      <Ionicons name={icon} size={17} color={t.text} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: t.card, borderRadius: radius.pill }}>
      {button("remove", value - 1, value <= 1)}
      <Text weight="semibold" center style={{ minWidth: 24 }}>
        {value}
      </Text>
      {button("add", value + 1, value >= Math.min(max, MAX_QTY))}
    </View>
  );
}

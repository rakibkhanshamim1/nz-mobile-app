import { Pressable, StyleProp, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, radius } from "@/lib/theme";
import { money } from "@/lib/format";
import { Text } from "./Text";

export function Radio({ selected }: { selected: boolean }) {
  const t = useTheme();
  return (
    <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1.6, borderColor: selected ? t.text : t.faint, alignItems: "center", justifyContent: "center" }}>
      {selected && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.text }} />}
    </View>
  );
}

export function Chip({ label, selected, disabled, onPress }: { label: string; selected?: boolean; disabled?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        height: 36,
        minWidth: 44,
        paddingHorizontal: 15,
        borderRadius: radius.pill,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: selected ? t.primary : t.card,
        opacity: disabled ? 0.35 : 1,
      }}
    >
      <Text size={13} weight={selected ? "semibold" : "medium"} color={selected ? t.onPrimary : t.text} style={disabled ? { textDecorationLine: "line-through" } : undefined}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Price({ sale, regular, size = 15 }: { sale: number; regular?: number; size?: number }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "baseline", gap: 7, flexWrap: "wrap" }}>
      <Text size={size} weight="bold">
        {money(sale)}
      </Text>
      {regular && regular > sale ? (
        <Text size={size - 2.5} mute style={{ textDecorationLine: "line-through" }}>
          {money(regular)}
        </Text>
      ) : null}
    </View>
  );
}

export function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
      <Text size={strong ? 17 : 14} weight={strong ? "bold" : "regular"} mute={!strong} style={{ flexShrink: 1 }}>
        {label}
      </Text>
      <Text size={strong ? 17 : 14} weight={strong ? "bold" : "semibold"}>
        {value}
      </Text>
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.card, borderRadius: radius.lg, padding: 16 }, style]}>{children}</View>;
}

export function Divider() {
  const t = useTheme();
  return <View style={{ height: 1, backgroundColor: t.line }} />;
}

export function MenuRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        minHeight: 54,
        borderBottomWidth: 1,
        borderBottomColor: t.line,
        opacity: pressed ? 0.5 : 1,
      })}
    >
      <Ionicons name={icon} size={22} color={t.text} />
      <Text size={15} weight="medium" style={{ flex: 1 }}>
        {label}
      </Text>
      {value ? <Text mute>{value}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={t.text} />
    </Pressable>
  );
}

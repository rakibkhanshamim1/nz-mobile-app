import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, radius } from "@/lib/theme";
import { Text } from "./ui/Text";
import { Input } from "./ui/Input";
import { Sheet } from "./ui/Sheet";

interface Option {
  id: number;
  name_bn: string;
  name_en: string;
}

export function LocationPicker({
  label,
  options,
  value,
  onChange,
  disabled,
  error,
}: {
  label: string;
  options: Option[];
  value?: number;
  onChange: (id: number) => void;
  disabled?: boolean;
  error?: string;
}) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = options.find((o) => o.id === value);
  const term = search.trim().toLowerCase();
  const shown = term ? options.filter((o) => o.name_en.toLowerCase().includes(term) || o.name_bn.includes(term)) : options;

  return (
    <View style={{ gap: 6 }}>
      <Text size={13} weight="medium">
        {label}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        onPress={() => {
          setSearch("");
          setOpen(true);
        }}
        style={{ height: 50, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: t.card, borderWidth: 1.2, borderColor: error ? t.text : t.card, opacity: disabled ? 0.45 : 1 }}
      >
        <Text size={15} color={selected ? t.text : t.faint}>
          {selected ? `${selected.name_bn} (${selected.name_en})` : `Select ${label.toLowerCase()}`}
        </Text>
        <Ionicons name="chevron-down" size={18} color={t.mute} />
      </Pressable>
      {error ? (
        <Text size={12} weight="semibold">
          ⓘ {error}
        </Text>
      ) : null}
      <Sheet visible={open} title={label} onClose={() => setOpen(false)}>
        <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
          <Input placeholder="Search..." value={search} onChangeText={setSearch} autoCorrect={false} />
        </View>
        <FlatList
          data={shown}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(o) => String(o.id)}
          style={{ height: 340 }}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onChange(item.id);
                setOpen(false);
              }}
              style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: t.line }}
            >
              <Text size={15} weight={item.id === value ? "bold" : "regular"}>
                {item.name_bn} <Text mute>{item.name_en}</Text>
              </Text>
              {item.id === value && <Ionicons name="checkmark" size={20} color={t.text} />}
            </Pressable>
          )}
        />
      </Sheet>
    </View>
  );
}

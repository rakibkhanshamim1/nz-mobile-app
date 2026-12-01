import { useEffect, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { font, radius, useTheme } from "@/lib/theme";
import { IconButton, goBack } from "@/components/ui/Header";
import { Empty } from "@/components/ui/States";
import { ProductList } from "@/components/ProductList";
import { TextInput } from "react-native";

export default function Search() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const [term, setTerm] = useState("");

  // Wait for a pause in typing before asking the server
  useEffect(() => {
    const timer = setTimeout(() => setTerm(text.trim()), 350);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <View style={{ flex: 1, paddingTop: insets.top }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingLeft: 10, paddingRight: 18, paddingVertical: 8 }}>
        <IconButton icon="chevron-back" label="Back" size={25} onPress={goBack} />
        <View style={{ flex: 1, height: 46, borderRadius: radius.pill, backgroundColor: t.card, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 10 }}>
          <Ionicons name="search-outline" size={19} color={t.mute} />
          <TextInput
            autoFocus
            value={text}
            onChangeText={setText}
            placeholder="Search products..."
            placeholderTextColor={t.mute}
            selectionColor={t.mute}
            cursorColor={t.text}
            returnKeyType="search"
            autoCorrect={false}
            style={{ flex: 1, height: 46, color: t.text, fontFamily: font.regular, fontSize: 15 }}
          />
        </View>
      </View>
      {term.length < 2 ? (
        <Empty icon="search-outline" title="Search Neeshanz" message="Type at least two letters of a product or category name." />
      ) : (
        <ProductList params={{ search: term }} />
      )}
    </View>
  );
}

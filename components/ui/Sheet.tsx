import { KeyboardAvoidingView, Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/lib/theme";
import { Text } from "./Text";
import { IconButton } from "./Header";

/** Bottom sheet used for pickers, sorting and the menu. */
export function Sheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.overlay }}>
        <Pressable accessibilityLabel="Close" style={{ flex: 1, minHeight: 60 }} onPress={onClose} />
        <View
          style={{
            maxHeight: "80%",
            backgroundColor: t.raised,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            borderWidth: t.dark ? 1 : 0,
            borderColor: t.line,
            paddingBottom: insets.bottom + 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 20, paddingRight: 10, paddingVertical: 10 }}>
            <Text size={17} weight="bold">
              {title}
            </Text>
            <IconButton icon="close" label="Close" onPress={onClose} />
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

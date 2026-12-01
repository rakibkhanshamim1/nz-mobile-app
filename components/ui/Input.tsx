import { useState } from "react";
import { TextInput, TextInputProps, View } from "react-native";
import { font, radius, useTheme } from "@/lib/theme";
import { Text } from "./Text";

interface Props extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, multiline, onFocus, onBlur, ...rest }: Props) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label && (
        <Text size={13} weight="medium">
          {label}
        </Text>
      )}
      <TextInput
        {...rest}
        accessibilityLabel={label}
        multiline={multiline}
        placeholderTextColor={t.faint}
        selectionColor={t.mute}
        cursorColor={t.text}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          {
            minHeight: multiline ? 88 : 50,
            paddingHorizontal: 14,
            paddingVertical: multiline ? 12 : 0,
            textAlignVertical: multiline ? "top" : "center",
            borderRadius: radius.md,
            borderWidth: 1.2,
            borderColor: error || focused ? t.text : t.card,
            backgroundColor: t.card,
            color: t.text,
            fontFamily: font.regular,
            fontSize: 15,
          },
          style,
        ]}
      />
      {error ? (
        <Text size={12} weight="semibold">
          ⓘ {error}
        </Text>
      ) : null}
    </View>
  );
}

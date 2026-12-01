import { useEffect, useRef } from "react";
import { Animated, Platform, StyleProp, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { Text } from "./Text";
import { Button } from "./Button";

export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const useNativeDriver = Platform.OS !== "web";
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return <Animated.View style={[{ backgroundColor: t.card, borderRadius: 14, opacity }, style]} />;
}

export function Empty({
  icon,
  title,
  message,
  action,
  onAction,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  action?: string;
  onAction?: () => void;
}) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 8 }}>
      <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: t.card, alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
        <Ionicons name={icon} size={34} color={t.text} />
      </View>
      <Text size={18} weight="bold" center>
        {title}
      </Text>
      {message ? (
        <Text mute center>
          {message}
        </Text>
      ) : null}
      {action && onAction ? <Button title={action} onPress={onAction} style={{ marginTop: 12, minWidth: 180 }} /> : null}
    </View>
  );
}

export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <Empty
      icon="cloud-offline-outline"
      title="Something went wrong"
      message={error instanceof Error ? error.message : undefined}
      action="Try again"
      onAction={retry}
    />
  );
}

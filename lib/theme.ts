// Black and white only: every colour here is a neutral. No gradients, no brand accents.
import { useColorScheme } from "react-native";
import { useSettings } from "@/store/settings";

const light = {
  dark: false,
  bg: "#FFFFFF",
  card: "#F4F4F4",
  raised: "#FFFFFF",
  text: "#0A0A0A",
  mute: "#6E6E6E",
  faint: "#A8A8A8",
  line: "#E9E9E9",
  primary: "#000000",
  onPrimary: "#FFFFFF",
  overlay: "rgba(0,0,0,0.45)",
};

export type Theme = typeof light;

const dark: Theme = {
  dark: true,
  bg: "#000000",
  card: "#121212",
  raised: "#0C0C0C",
  text: "#FFFFFF",
  mute: "#9C9C9C",
  faint: "#5E5E5E",
  line: "#242424",
  primary: "#FFFFFF",
  onPrimary: "#000000",
  overlay: "rgba(0,0,0,0.7)",
};

export function useTheme(): Theme {
  const system = useColorScheme();
  const mode = useSettings((s) => s.theme);
  const scheme = mode === "system" ? system : mode;
  return scheme === "dark" ? dark : light;
}

export const font = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  heavy: "Inter_800ExtraBold",
};

export const radius = { sm: 10, md: 14, lg: 18, pill: 999 };
export const space = 18;

import { Text as RNText, TextProps } from "react-native";
import { font, useTheme } from "@/lib/theme";

interface Props extends TextProps {
  size?: number;
  weight?: keyof typeof font;
  mute?: boolean;
  color?: string;
  center?: boolean;
}

export function Text({ size = 14, weight = "regular", mute, color, center, style, ...rest }: Props) {
  const t = useTheme();
  return (
    <RNText
      {...rest}
      style={[
        {
          fontFamily: font[weight],
          fontSize: size,
          lineHeight: Math.round(size * 1.4),
          color: color ?? (mute ? t.mute : t.text),
          textAlign: center ? "center" : undefined,
        },
        style,
      ]}
    />
  );
}

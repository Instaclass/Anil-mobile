import { Text, TextProps } from "react-native";
import { useTheme } from "@/theme/ThemeContext";

type Props = TextProps & {
  muted?: boolean;
  bold?: boolean;
};

export function AppText({ muted, bold, style, ...rest }: Props) {
  const { theme } = useTheme();
  return (
    <Text
      style={[
        {
          color: muted ? theme.colors.textMuted : theme.colors.text,
          fontSize: theme.typography.body,
          fontWeight: bold ? "700" : "400",
        },
        style,
      ]}
      {...rest}
    />
  );
}

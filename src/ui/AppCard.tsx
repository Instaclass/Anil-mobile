import { PropsWithChildren } from "react";
import { Platform, StyleSheet, View, ViewProps } from "react-native";
import { useTheme } from "@/theme/ThemeContext";

type AppCardProps = ViewProps & PropsWithChildren;

export function AppCard({ children, style, ...rest }: AppCardProps) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.md,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 10 },
      },
      android: { elevation: 4 },
      default: {},
    }),
  },
});

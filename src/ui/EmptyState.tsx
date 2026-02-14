import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/AppText";
import { useTheme } from "@/theme/ThemeContext";

type EmptyStateProps = {
  title: string;
  hint: string;
};

export function EmptyState({ title, hint }: EmptyStateProps) {
  const { theme } = useTheme();
  return (
    <View style={[styles.wrap, { borderColor: theme.colors.border }]}>
      <AppText bold>{title}</AppText>
      <AppText muted>{hint}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
});

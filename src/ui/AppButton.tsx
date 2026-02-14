import { ActivityIndicator, Pressable, StyleSheet } from "react-native";
import { AppText } from "@/ui/AppText";
import { useTheme } from "@/theme/ThemeContext";

type AppButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function AppButton({ title, onPress, loading, disabled }: AppButtonProps) {
  const { theme } = useTheme();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.button,
        {
          backgroundColor: isDisabled ? theme.colors.textMuted : theme.colors.primary,
          borderRadius: theme.radii.md,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#FFF" />
      ) : (
        <AppText bold style={styles.label}>
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  label: {
    color: "#FFF",
  },
});

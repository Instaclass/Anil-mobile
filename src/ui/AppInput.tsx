import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, TextInput, TextInputProps, Pressable, View } from "react-native";
import { useTheme } from "@/theme/ThemeContext";

type AppInputProps = TextInputProps & {
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onPressRightIcon?: () => void;
  rightIconAccessibilityLabel?: string;
};

export function AppInput({
  style,
  rightIcon,
  onPressRightIcon,
  rightIconAccessibilityLabel,
  ...rest
}: AppInputProps) {
  const { theme } = useTheme();
  const multiline = Boolean(rest.multiline);
  return (
    <View
      style={[
        styles.wrapper,
        multiline ? styles.multilineWrapper : null,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.md,
        },
      ]}
    >
      <TextInput
        placeholderTextColor={theme.colors.textMuted}
        style={[
          styles.input,
          rightIcon ? styles.inputWithRightIcon : null,
          multiline ? styles.multilineInput : null,
          { color: theme.colors.text },
          style,
        ]}
        {...rest}
      />
      {rightIcon ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={rightIconAccessibilityLabel}
          onPress={onPressRightIcon}
          hitSlop={8}
          style={styles.rightIconButton}
        >
          <Ionicons name={rightIcon} size={20} color={theme.colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  multilineWrapper: {
    justifyContent: "flex-start",
    paddingTop: 10,
    paddingBottom: 10,
  },
  input: {
    fontSize: 15,
  },
  inputWithRightIcon: {
    paddingRight: 34,
  },
  rightIconButton: {
    position: "absolute",
    right: 10,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  multilineInput: {
    textAlignVertical: "top",
  },
});

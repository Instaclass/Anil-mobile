import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { AppCard } from "@/ui/AppCard";
import { AppText } from "@/ui/AppText";
import { useTheme } from "@/theme/ThemeContext";

export type AppSelectOption = {
  label: string;
  value: string;
};

type AppSelectProps = {
  label?: string;
  value: string;
  options: AppSelectOption[];
  placeholder?: string;
  onChange: (next: string) => void;
  disabled?: boolean;
};

export function AppSelect({
  label,
  value,
  options,
  placeholder = "Select",
  onChange,
  disabled = false,
}: AppSelectProps) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);

  const selectedLabel = useMemo(
    () => options.find((opt) => opt.value === value)?.label ?? "",
    [options, value]
  );

  return (
    <View>
      {label ? (
        <AppText bold style={{ marginBottom: 6 }}>
          {label}
        </AppText>
      ) : null}
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[
          styles.trigger,
          {
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
            opacity: disabled ? 0.6 : 1,
          },
        ]}
      >
        <View style={styles.triggerLeft}>
          <Ionicons
            name="apps-outline"
            size={16}
            color={selectedLabel ? theme.colors.primary : theme.colors.textMuted}
          />
          <AppText style={{ color: selectedLabel ? theme.colors.text : theme.colors.textMuted }}>
            {selectedLabel || placeholder}
          </AppText>
        </View>
        <Ionicons name="chevron-down" size={18} color={theme.colors.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable onPress={() => {}} style={styles.sheet}>
            <AppCard>
              <View style={[styles.sheetHandle, { backgroundColor: theme.colors.border }]} />
              <AppText bold style={styles.sheetTitle}>
                {label || placeholder}
              </AppText>
              <ScrollView style={styles.optionList} showsVerticalScrollIndicator={false}>
                {options.length ? (
                  options.map((opt) => {
                    const isActive = opt.value === value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => {
                          onChange(opt.value);
                          setOpen(false);
                        }}
                        style={[
                          styles.option,
                          {
                            borderColor: isActive ? theme.colors.primary : theme.colors.border,
                            backgroundColor: isActive
                              ? theme.isDark
                                ? "rgba(77,124,254,0.25)"
                                : "rgba(15,61,222,0.08)"
                              : theme.colors.surface,
                          },
                        ]}
                      >
                        <AppText bold={isActive} style={{ color: theme.colors.text }}>
                          {opt.label}
                        </AppText>
                        {isActive ? (
                          <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color={theme.colors.primary}
                          />
                        ) : (
                          <Ionicons
                            name="ellipse-outline"
                            size={18}
                            color={theme.colors.textMuted}
                          />
                        )}
                      </Pressable>
                    );
                  })
                ) : (
                  <AppText muted>No options available</AppText>
                )}
              </ScrollView>
            </AppCard>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  triggerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  sheet: {
    width: "100%",
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 999,
    alignSelf: "center",
    marginBottom: 12,
  },
  sheetTitle: {
    marginBottom: 10,
  },
  optionList: {
    maxHeight: 320,
  },
  option: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});

import { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { AppCard } from "@/ui/AppCard";
import { AppInput } from "@/ui/AppInput";
import { AppSelect } from "@/ui/AppSelect";
import { AppText } from "@/ui/AppText";
import { useTheme } from "@/theme/ThemeContext";

type AppDateFieldProps = {
  label?: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
};

const pad = (v: number) => String(v).padStart(2, "0");

function parseDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value || "").trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function formatDate(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

export function AppDateField({
  label,
  value,
  onChange,
  placeholder = "YYYY-MM-DD",
}: AppDateFieldProps) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const today = new Date();
  const fallback = {
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    day: today.getDate(),
  };
  const parsed = parseDate(value) ?? fallback;
  const [year, setYear] = useState(parsed.year);
  const [month, setMonth] = useState(parsed.month);
  const [day, setDay] = useState(parsed.day);

  const yearOptions = useMemo(() => {
    const current = today.getFullYear();
    const list: Array<{ label: string; value: string }> = [];
    for (let y = current - 5; y <= current + 2; y += 1) {
      list.push({ label: String(y), value: String(y) });
    }
    return list;
  }, [today]);

  const monthOptions = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        label: pad(i + 1),
        value: String(i + 1),
      })),
    []
  );

  const dayOptions = useMemo(
    () =>
      Array.from({ length: daysInMonth(year, month) }).map((_, i) => ({
        label: pad(i + 1),
        value: String(i + 1),
      })),
    [year, month]
  );

  return (
    <View>
      {label ? (
        <AppText bold style={{ marginBottom: 6 }}>
          {label}
        </AppText>
      ) : null}
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <AppInput
            value={value}
            placeholder={placeholder}
            onChangeText={(text) => onChange(text)}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        <Pressable
          onPress={() => {
            const next = parseDate(value) ?? fallback;
            setYear(next.year);
            setMonth(next.month);
            setDay(next.day);
            setOpen(true);
          }}
          style={[
            styles.pickButton,
            {
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <AppText bold>Pick</AppText>
        </Pressable>
      </View>
      <AppText muted style={{ marginTop: 4 }}>
        You can type manually or use picker.
      </AppText>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable onPress={() => {}} style={styles.sheet}>
            <AppCard>
              <AppText bold style={{ marginBottom: 10 }}>
                Select Date
              </AppText>
              <View style={styles.pickerRow}>
                <View style={styles.pickerCol}>
                  <AppSelect
                    value={String(year)}
                    options={yearOptions}
                    onChange={(v) => setYear(Number(v))}
                    placeholder="Year"
                  />
                </View>
                <View style={styles.pickerCol}>
                  <AppSelect
                    value={String(month)}
                    options={monthOptions}
                    onChange={(v) => setMonth(Number(v))}
                    placeholder="Month"
                  />
                </View>
                <View style={styles.pickerCol}>
                  <AppSelect
                    value={String(day)}
                    options={dayOptions}
                    onChange={(v) => setDay(Number(v))}
                    placeholder="Day"
                  />
                </View>
              </View>
              <View style={styles.actions}>
                <Pressable
                  onPress={() => {
                    onChange(formatDate(year, month, Math.min(day, daysInMonth(year, month))));
                    setOpen(false);
                  }}
                  style={[
                    styles.actionButton,
                    {
                      backgroundColor: theme.colors.primary,
                      borderColor: theme.colors.primary,
                    },
                  ]}
                >
                  <AppText bold style={{ color: "#FFF" }}>
                    Apply
                  </AppText>
                </Pressable>
              </View>
            </AppCard>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pickButton: {
    minHeight: 48,
    minWidth: 72,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 16,
  },
  sheet: {
    width: "100%",
  },
  pickerRow: {
    flexDirection: "row",
    gap: 8,
  },
  pickerCol: {
    flex: 1,
  },
  actions: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  actionButton: {
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});

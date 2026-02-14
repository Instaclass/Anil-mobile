import { PropsWithChildren } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View, Platform } from "react-native";
import { AppText } from "@/ui/AppText";
import { useTheme } from "@/theme/ThemeContext";

type GradientTuple = [string, string, ...string[]];

type ModuleGridCardProps = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: GradientTuple;
  onPress: () => void;
};

type SubpageActionCardProps = PropsWithChildren<{
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  colors: GradientTuple;
}>;

export function ModuleGridCard({ title, icon, colors, onPress }: ModuleGridCardProps) {
  const { theme } = useTheme();

  const base = theme.isDark ? "#151F38" : colors[0];
  const accent = theme.isDark ? "#233156" : colors[1];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.gridItem,
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.95 },
      ]}
    >
      <View style={[styles.moduleCard, { backgroundColor: base, borderColor: theme.colors.border }]}>
        <View style={[styles.blobA, { backgroundColor: accent }]} />
        <View style={[styles.blobB, { backgroundColor: accent }]} />

        <View
          style={[
            styles.iconChip,
            {
              backgroundColor: theme.isDark
                ? "rgba(255,255,255,0.08)"
                : "rgba(255,255,255,0.6)",
              borderColor: theme.isDark ? "rgba(255,255,255,0.10)" : "rgba(17,24,39,0.06)",
            },
          ]}
        >
          <Ionicons name={icon} size={22} color={theme.isDark ? "#E5E7EB" : "#0B2B5B"} />
        </View>

        <AppText bold style={[styles.gridTitle, { color: theme.colors.text }]}>
          {title}
        </AppText>

        <Ionicons
          name="chevron-forward"
          size={16}
          color={theme.isDark ? "rgba(229,231,235,0.7)" : "rgba(17,24,39,0.55)"}
          style={styles.chev}
        />
      </View>
    </Pressable>
  );
}

export function SubpageActionCard({
  title,
  description,
  icon,
  onPress,
  colors,
  children,
}: SubpageActionCardProps) {
  const { theme } = useTheme();

  const base = theme.isDark ? "#141D34" : theme.colors.surface;
  const accent = theme.isDark ? "rgba(77,124,254,0.18)" : colors[0];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionWrap,
        pressed && { transform: [{ scale: 0.99 }], opacity: 0.96 },
      ]}
    >
      <View style={[styles.actionCard, { backgroundColor: base, borderColor: theme.colors.border }]}>
        <View style={[styles.actionBlob, { backgroundColor: accent }]} />

        <View
          style={[
            styles.actionIcon,
            {
              backgroundColor: theme.isDark ? "rgba(255,255,255,0.06)" : "rgba(15,61,222,0.06)",
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name={icon} size={22} color={theme.isDark ? "#C8D8FF" : "#0F3DDE"} />
        </View>

        <View style={{ flex: 1 }}>
          <AppText bold style={{ fontSize: 16 }}>
            {title}
          </AppText>
          <AppText muted style={{ marginTop: 4 }}>
            {description}
          </AppText>
          {children ? <View style={{ marginTop: 10 }}>{children}</View> : null}
        </View>

        <Ionicons
          name="chevron-forward"
          size={18}
          color={theme.isDark ? "rgba(229,231,235,0.7)" : "rgba(17,24,39,0.45)"}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gridItem: {
    width: "48%",
    marginBottom: 12,
  },
  moduleCard: {
    height: 92,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    justifyContent: "space-between",
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 8 },
      },
      android: { elevation: 4 },
      default: {},
    }),
  },
  iconChip: {
    width: 34,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  gridTitle: {
    fontSize: 13,
    lineHeight: 16,
    maxWidth: "88%",
  },
  chev: {
    position: "absolute",
    right: 12,
    bottom: 12,
  },
  blobA: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 999,
    right: -50,
    top: -50,
    opacity: 0.55,
  },
  blobB: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 999,
    left: -60,
    bottom: -70,
    opacity: 0.25,
  },

  actionWrap: {
    marginBottom: 12,
  },
  actionCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 8 },
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
  actionBlob: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 999,
    right: -140,
    top: -150,
    opacity: 0.22,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

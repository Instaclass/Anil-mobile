import { Pressable, StyleSheet, View, Platform } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/ui/AppText";
import { useAppDispatch } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { useTheme } from "@/theme/ThemeContext";

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
};

export function AppHeader({ title, subtitle, showBack = false }: AppHeaderProps) {
  const { theme, mode, setMode } = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();

  const canGoBack = showBack && navigation.canGoBack();

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {/* Decorative blobs */}
        <View
          style={[
            styles.blobA,
            {
              backgroundColor: theme.isDark
                ? "rgba(77,124,254,0.25)"
                : "rgba(15,61,222,0.12)",
            },
          ]}
        />
        <View
          style={[
            styles.blobB,
            {
              backgroundColor: theme.isDark
                ? "rgba(16,185,129,0.18)"
                : "rgba(255,178,92,0.18)",
            },
          ]}
        />

        <View style={styles.row}>
          <View style={styles.left}>
            {canGoBack ? (
              <Pressable
                onPress={() => navigation.goBack()}
                style={({ pressed }) => [
                  styles.iconButton,
                  {
                    backgroundColor: theme.isDark
                      ? "rgba(255,255,255,0.06)"
                      : "rgba(17,24,39,0.04)",
                    borderColor: theme.colors.border,
                  },
                  pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
                ]}
                hitSlop={10}
              >
                <Ionicons name="arrow-back" size={18} color={theme.colors.text} />
              </Pressable>
            ) : null}

            <View style={styles.titleArea}>
              <AppText bold style={[styles.title, { color: theme.colors.text }]}>
                {title}
              </AppText>

              {subtitle ? (
                <View
                  style={[
                    styles.subtitlePill,
                    {
                      backgroundColor: theme.isDark
                        ? "rgba(255,255,255,0.06)"
                        : "rgba(15,61,222,0.06)",
                      borderColor: theme.isDark ? theme.colors.border : "rgba(15,61,222,0.12)",
                    },
                  ]}
                >
                  <Ionicons
                    name="sparkles-outline"
                    size={12}
                    color={theme.isDark ? "rgba(229,231,235,0.85)" : "rgba(15,61,222,0.85)"}
                  />
                  <AppText
                    style={{
                      fontSize: 12,
                      color: theme.isDark ? theme.colors.textMuted : "rgba(15,61,222,0.85)",
                    }}
                  >
                    {subtitle}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => setMode(mode === "light" ? "dark" : "light")}
              style={({ pressed }) => [
                styles.iconButton,
                {
                  backgroundColor: theme.isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(17,24,39,0.04)",
                  borderColor: theme.colors.border,
                },
                pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
              ]}
              hitSlop={10}
            >
              <Ionicons
                name={mode === "light" ? "moon-outline" : "sunny-outline"}
                size={18}
                color={theme.colors.text}
              />
            </Pressable>

            <Pressable
              onPress={() => dispatch(logout())}
              style={({ pressed }) => [
                styles.iconButton,
                {
                  backgroundColor: theme.isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(17,24,39,0.04)",
                  borderColor: theme.colors.border,
                },
                pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
              ]}
              hitSlop={10}
            >
              <Ionicons name="log-out-outline" size={18} color={theme.colors.text} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 14,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
    flex: 1,
  },
  titleArea: {
    flexShrink: 1,
  },
  title: {
    fontSize: 18,
    lineHeight: 22,
  },
  subtitlePill: {
    marginTop: 6,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  iconButton: {
    borderWidth: 1,
    borderRadius: 999,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  blobA: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 999,
    right: -90,
    top: -120,
  },
  blobB: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 999,
    left: -140,
    bottom: -160,
  },
});

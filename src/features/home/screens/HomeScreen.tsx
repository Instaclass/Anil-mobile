import { useMemo } from "react";
import { StyleSheet, View, Platform } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { AppLayout } from "@/layouts/AppLayout";
import { useAppSelector } from "@/store/hooks";
import { ModuleGridCard } from "@/ui/MenuCards";
import { AppText } from "@/ui/AppText";
import { useTheme } from "@/theme/ThemeContext";

type HomeItem = {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
  action: () => void;
};

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();

  const role = useAppSelector((state) => state.auth.user?.role);
  const moduleOverrides = useAppSelector((state) => state.auth.user?.moduleOverrides);
  const isEnabled = (key: string) => moduleOverrides?.[key] ?? true;
  const canManageNotifications = role === "schoolAdmin" || role === "superAdmin";

  const items = useMemo<HomeItem[]>(
    () =>
      [
        {
          id: "dashboard",
          title: "Dashboard",
          icon: "home",
          colors: ["#CFE8FF", "#6BB6FF"],
          action: () => navigation.navigate("Dashboard"),
        },
        isEnabled("attendance")
          ? {
              id: "attendance",
              title: "Attendance",
              icon: "calendar",
              colors: ["#D7FBE3", "#56D98D"],
              action: () => navigation.navigate("AttendanceTab"),
            }
          : null,
        isEnabled("homework")
          ? {
              id: "homework",
              title: "Homework",
              icon: "book",
              colors: ["#FFE8C7", "#FFB25C"],
              action: () => navigation.navigate("HomeworkTab"),
            }
          : null,
        isEnabled("tests")
          ? {
              id: "tests",
              title: "Tests",
              icon: "clipboard",
              colors: ["#E8DAFF", "#A98BFF"],
              action: () => navigation.navigate("TestsTab"),
            }
          : null,
        isEnabled("notices")
          ? {
              id: "notifications",
              title: canManageNotifications ? "Updates" : "Notices",
              icon: "notifications",
              colors: ["#D8F3FF", "#63C8FF"],
              action: () => navigation.navigate("NotificationsTab"),
            }
          : null,
      ].filter(Boolean) as HomeItem[],
    [canManageNotifications, navigation, moduleOverrides]
  );

  const greeting = role ? `Welcome, ${role}` : "Welcome";

  return (
    <AppLayout title="InstaClass" subtitle={greeting}>
      {/* Hero */}
      <View
        style={[
          styles.hero,
          {
            backgroundColor: theme.isDark ? "#121B31" : theme.colors.primary,
            borderColor: theme.isDark ? theme.colors.border : "rgba(255,255,255,0.18)",
          },
        ]}
      >
        <View
          style={[
            styles.heroBlob1,
            {
              backgroundColor: theme.isDark
                ? "rgba(77,124,254,0.35)"
                : "rgba(255,255,255,0.22)",
            },
          ]}
        />
        <View
          style={[
            styles.heroBlob2,
            {
              backgroundColor: theme.isDark
                ? "rgba(16,185,129,0.28)"
                : "rgba(255,184,77,0.30)",
            },
          ]}
        />

        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ionicons name="sparkles" size={18} color="#FFFFFF" />
          </View>
          <AppText bold style={styles.heroTitle}>
            Quick shortcuts
          </AppText>
        </View>

        <AppText style={styles.heroSub}>
          Open a module and continue where you left off.
        </AppText>

        <View style={styles.heroPills}>
          <View
            style={[
              styles.pill,
              { backgroundColor: theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.20)" },
            ]}
          >
            <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
            <AppText style={styles.pillText}>Role-based access</AppText>
          </View>

          <View
            style={[
              styles.pill,
              { backgroundColor: theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.20)" },
            ]}
          >
            <Ionicons name="flash" size={14} color="#FFFFFF" />
            <AppText style={styles.pillText}>Fast & simple</AppText>
          </View>
        </View>
      </View>

      <View style={styles.sectionTop}>
        <AppText bold style={{ fontSize: 14 }}>
          Modules
        </AppText>
        <AppText muted style={{ fontSize: 12 }}>
          Tap to open
        </AppText>
      </View>

      <View style={styles.grid}>
        {items.map((item) => (
          <ModuleGridCard key={item.id} title={item.title} icon={item.icon} colors={item.colors} onPress={item.action} />
        ))}
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 10 },
      },
      android: { elevation: 5 },
      default: {},
    }),
  },
  heroBlob1: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 999,
    right: -90,
    top: -120,
  },
  heroBlob2: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 999,
    left: -120,
    bottom: -140,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  heroIcon: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.20)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  heroSub: {
    color: "rgba(255,255,255,0.85)",
    marginBottom: 12,
  },
  heroPills: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  pillText: {
    color: "#FFFFFF",
    fontSize: 12,
  },
  sectionTop: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: 2,
    marginBottom: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
});

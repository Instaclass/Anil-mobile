import { useEffect } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { AppLayout } from "@/layouts/AppLayout";
import { AppCard } from "@/ui/AppCard";
import { AppText } from "@/ui/AppText";
import { EmptyState } from "@/ui/EmptyState";
import { useTheme } from "@/theme/ThemeContext";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchDashboard } from "@/store/slices/dashboardSlice";

type DashboardScreenProps = {
  showBack?: boolean;
};

export function DashboardScreen({ showBack = false }: DashboardScreenProps) {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();
  const { sections, isLoading, error, subtitle } = useAppSelector(
    (state) => state.dashboard
  );
  const userRole = useAppSelector((state) => state.auth.user?.role);

  useEffect(() => {
    void dispatch(fetchDashboard());
  }, [dispatch]);

  return (
    <AppLayout
      title="Dashboard"
      subtitle={subtitle || `Role: ${userRole ?? "user"}`}
      scroll={false}
      showBack={showBack}
    >
      <FlatList
        data={sections}
        keyExtractor={(item) => `${item.id}`}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void dispatch(fetchDashboard())}
          />
        }
        renderItem={({ item }) => (
          <AppCard style={styles.sectionCard}>
            <AppText bold style={styles.sectionTitle}>
              {item.title}
            </AppText>
            <View style={styles.metricsWrap}>
              {item.metrics.map((metric) => {
                const toneStyle =
                  metric.tone === "primary"
                    ? styles.metricPrimary
                    : metric.tone === "success"
                    ? styles.metricSuccess
                    : metric.tone === "danger"
                    ? styles.metricDanger
                    : null;
                return (
                  <View
                    key={metric.id}
                    style={[
                      styles.metric,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor: theme.colors.border,
                      },
                      toneStyle,
                    ]}
                  >
                    <AppText muted style={styles.metricLabel}>
                      {metric.label}
                    </AppText>
                    <AppText bold style={styles.metricValue}>
                      {metric.value}
                    </AppText>
                    {metric.helper ? (
                      <AppText muted style={styles.metricHelper}>
                        {metric.helper}
                      </AppText>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </AppCard>
        )}
        ListEmptyComponent={
          <EmptyState
            title="No Dashboard Data"
            hint={error ?? "Primary dashboard data is not available."}
          />
        }
        contentContainerStyle={styles.listContent}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 12,
  },
  sectionCard: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 10,
  },
  metricsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metric: {
    minWidth: "47%",
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  metricLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    lineHeight: 22,
  },
  metricHelper: {
    marginTop: 2,
    fontSize: 11,
  },
  metricPrimary: {
    borderColor: "#9FC2FF",
  },
  metricSuccess: {
    borderColor: "#86E0C0",
  },
  metricDanger: {
    borderColor: "#F4A5A5",
  },
});

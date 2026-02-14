import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { AppLayout } from "@/layouts/AppLayout";
import {
  createNotificationApi,
  getNotificationSettingsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  notificationsApi,
  updateNotificationSettingsApi,
} from "@/services/api/endpoints";
import { onModuleChanged, onNotification } from "@/services/socket/realtime";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/ThemeContext";
import { AppButton } from "@/ui/AppButton";
import { AppCard } from "@/ui/AppCard";
import { AppInput } from "@/ui/AppInput";
import { AppText } from "@/ui/AppText";
import { EmptyState } from "@/ui/EmptyState";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
};

type NotificationsScreenProps = {
  mode?: "manage" | "view";
  layoutTitle?: string;
  layoutSubtitle?: string;
  showBack?: boolean;
};

export function NotificationsScreen({
  mode = "view",
  layoutTitle = "Notifications",
  layoutSubtitle = "Latest updates and reminders",
  showBack = false,
}: NotificationsScreenProps) {
  const { theme } = useTheme();
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManageRole = role === "schoolAdmin" || role === "superAdmin";
  const canManage = canManageRole && mode === "manage";
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [settings, setSettings] = useState<Record<string, boolean>>({});

  useEffect(() => {
    void loadNotifications();
    if (canManage) {
      void loadSettings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canManage]);

  useEffect(() => {
    let offModule: (() => void) | undefined;
    let offNotification: (() => void) | undefined;

    void onModuleChanged((evt) => {
      if (evt?.module !== "notifications" && evt?.module !== "notices") return;
      void loadNotifications();
    }).then((cleanup) => {
      offModule = cleanup;
    });

    void onNotification(() => {
      void loadNotifications();
    }).then((cleanup) => {
      offNotification = cleanup;
    });

    return () => {
      if (offModule) offModule();
      if (offNotification) offNotification();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const settingsEntries = useMemo(() => Object.entries(settings), [settings]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationsApi();
      const list = Array.isArray(data?.items) ? data.items : [];
      setItems(
        list.map((item: any) => ({
          id: String(item._id ?? item.id),
          title: String(item.title ?? item.type ?? "Notification"),
          body: String(item.message ?? item.body ?? ""),
        }))
      );
      setUnreadCount(Number(data?.unreadCount ?? 0));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      const data = await getNotificationSettingsApi();
      if (data?.modules && typeof data.modules === "object") {
        setSettings(data.modules as Record<string, boolean>);
      }
    } catch {
      // keep silent for non-admin or unavailable settings
    }
  };

  const markRead = async (id: string) => {
    try {
      await markNotificationReadApi(id);
      await loadNotifications();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to mark as read.");
    }
  };

  const markAll = async () => {
    try {
      await markAllNotificationsReadApi();
      await loadNotifications();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to mark all as read.");
    }
  };

  const publish = async () => {
    if (!canManage || !title.trim() || !message.trim()) return;
    try {
      setSaving(true);
      setError(null);
      await createNotificationApi({
        title: title.trim(),
        message: message.trim(),
        type: "announcement",
        priority: "normal",
      });
      setTitle("");
      setMessage("");
      await loadNotifications();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to publish notification.");
    } finally {
      setSaving(false);
    }
  };

  const saveSettings = async () => {
    if (!canManage) return;
    try {
      setSaving(true);
      setError(null);
      await updateNotificationSettingsApi(settings);
      await loadSettings();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to update settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout
      title={layoutTitle}
      subtitle={layoutSubtitle}
      scroll={false}
      showBack={showBack}
    >
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => void loadNotifications()}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <AppCard style={{ marginBottom: 10 }}>
              <AppText bold>Unread: {unreadCount}</AppText>
              <View style={styles.actionRow}>
                <View style={{ flex: 1 }}>
                  <AppButton title="Mark All Read" onPress={() => void markAll()} />
                </View>
              </View>
            </AppCard>
            {canManage ? (
              <AppCard style={{ marginBottom: 10 }}>
                <AppText bold style={{ marginBottom: 8 }}>
                  Send Notification
                </AppText>
                <View style={{ gap: 8 }}>
                  <AppInput placeholder="Title" value={title} onChangeText={setTitle} />
                  <AppInput placeholder="Message" value={message} onChangeText={setMessage} />
                  <AppButton title="Publish" loading={saving} onPress={() => void publish()} />
                </View>
                {settingsEntries.length ? (
                  <View style={{ marginTop: 12 }}>
                    <AppText bold style={{ marginBottom: 8 }}>
                      Notification Modules
                    </AppText>
                    <View style={styles.chipWrap}>
                      {settingsEntries.map(([key, value]) => (
                        <Pressable
                          key={key}
                          onPress={() =>
                            setSettings((prev) => ({
                              ...prev,
                              [key]: !value,
                            }))
                          }
                          style={[
                            styles.chip,
                            {
                              borderColor: theme.colors.border,
                              backgroundColor: value ? theme.colors.primary : theme.colors.surface,
                            },
                          ]}
                        >
                          <AppText style={{ color: value ? "#FFF" : theme.colors.text }}>
                            {key}
                          </AppText>
                        </Pressable>
                      ))}
                    </View>
                    <View style={{ marginTop: 8 }}>
                      <AppButton
                        title="Save Module Settings"
                        loading={saving}
                        onPress={() => void saveSettings()}
                      />
                    </View>
                  </View>
                ) : null}
              </AppCard>
            ) : null}
            {error ? <AppText style={{ color: theme.colors.danger }}>{error}</AppText> : null}
          </View>
        }
        renderItem={({ item }) => (
          <AppCard style={{ marginBottom: 10 }}>
            <AppText bold>{item.title}</AppText>
            <AppText muted>{item.body}</AppText>
            <View style={{ marginTop: 8 }}>
              <AppButton title="Mark Read" onPress={() => void markRead(item.id)} />
            </View>
          </AppCard>
        )}
        ListEmptyComponent={
          <EmptyState title="No Notifications" hint="You are all caught up." />
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    marginBottom: 6,
  },
  actionRow: {
    marginTop: 8,
    flexDirection: "row",
    gap: 8,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});

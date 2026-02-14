import { useEffect } from "react";
import { Alert } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AppProviders } from "@/app/providers/AppProviders";
import { RootNavigator } from "@/navigation/RootNavigator";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { bootstrapAuth } from "@/store/slices/authSlice";
import {
  connectRealtime,
  disconnectRealtime,
  onNotification,
} from "@/services/socket/realtime";
import {
  deactivatePushNotifications,
  onPushNotificationResponse,
  registerPushNotifications,
} from "@/services/notifications/push";
import { navigateToNotifications } from "@/navigation/rootNavigation";
import { useTheme } from "@/theme/ThemeContext";

function AppBootstrap() {
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const { theme } = useTheme();

  useEffect(() => {
    void dispatch(bootstrapAuth());
  }, [dispatch]);

  useEffect(() => {
    if (accessToken) {
      void connectRealtime();
      void registerPushNotifications();
      return;
    }
    void deactivatePushNotifications();
    disconnectRealtime();
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;

    let cleanup: (() => void) | undefined;
    let active = true;

    void onNotification((payload) => {
      const title = String(payload?.title || "Notification");
      const message = String(payload?.message || "You have a new update.");
      Alert.alert(title, message, [
        { text: "Dismiss", style: "cancel" },
        {
          text: "View",
          onPress: () => navigateToNotifications(),
        },
      ]);
    }).then((off) => {
      if (!active) {
        off();
        return;
      }
      cleanup = off;
    });

    return () => {
      active = false;
      if (cleanup) cleanup();
    };
  }, [accessToken]);

  useEffect(() => onPushNotificationResponse(() => navigateToNotifications()), []);

  return (
    <>
      <StatusBar style={theme.isDark ? "light" : "dark"} />
      <RootNavigator />
    </>
  );
}

export function AppRoot() {
  return (
    <AppProviders>
      <AppBootstrap />
    </AppProviders>
  );
}

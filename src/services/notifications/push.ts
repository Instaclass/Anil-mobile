import { Platform } from "react-native";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import {
  deactivatePushDeviceApi,
  registerPushDeviceApi,
} from "@/services/api/endpoints";

let registeredToken: string | null = null;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function getProjectId() {
  return (
    Constants.expoConfig?.extra?.eas?.projectId ||
    Constants.easConfig?.projectId ||
    undefined
  );
}

export async function registerPushNotifications() {
  const permission = await Notifications.getPermissionsAsync();
  let finalStatus = permission.status;
  if (finalStatus !== "granted") {
    const request = await Notifications.requestPermissionsAsync();
    finalStatus = request.status;
  }
  if (finalStatus !== "granted") return null;

  const projectId = getProjectId();
  let tokenResult;
  try {
    tokenResult = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();
  } catch (error) {
    // Fallback for builds where projectId is not embedded.
    tokenResult = await Notifications.getExpoPushTokenAsync();
    console.log("[PUSH] token fetch fallback used:", error);
  }
  const token = String(tokenResult.data || "").trim();
  if (!token) return null;

  await registerPushDeviceApi({
    token,
    platform:
      Platform.OS === "ios" || Platform.OS === "android" || Platform.OS === "web"
        ? Platform.OS
        : "unknown",
    appVersion: String(Constants.expoConfig?.version || ""),
  });
  registeredToken = token;
  return token;
}

export async function deactivatePushNotifications() {
  if (!registeredToken) return;
  try {
    await deactivatePushDeviceApi(registeredToken);
  } catch {
    // best effort
  }
  registeredToken = null;
}

export function onPushNotificationResponse(listener: () => void) {
  const sub = Notifications.addNotificationResponseReceivedListener(() => {
    listener();
  });
  return () => sub.remove();
}

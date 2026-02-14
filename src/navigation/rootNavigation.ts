import { createNavigationContainerRef } from "@react-navigation/native";

export const rootNavigationRef = createNavigationContainerRef();

export function navigateToNotifications() {
  if (!rootNavigationRef.isReady()) return;

  (rootNavigationRef as any).navigate("AppTabs", {
    screen: "NotificationsTab",
    params: {
      screen: "ViewNotifications",
    },
  });
}

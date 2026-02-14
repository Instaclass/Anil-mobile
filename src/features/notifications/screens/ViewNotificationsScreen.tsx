import { NotificationsScreen } from "@/features/notifications/screens/NotificationsScreen";

export function ViewNotificationsScreen() {
  return (
    <NotificationsScreen
      mode="view"
      layoutTitle="View Notifications"
      layoutSubtitle="Read notices and reminders"
      showBack
    />
  );
}

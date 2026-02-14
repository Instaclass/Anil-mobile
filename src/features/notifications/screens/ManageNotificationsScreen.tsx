import { NotificationsScreen } from "@/features/notifications/screens/NotificationsScreen";

export function ManageNotificationsScreen() {
  return (
    <NotificationsScreen
      mode="manage"
      layoutTitle="Manage Notifications"
      layoutSubtitle="Publish updates and configure module notifications"
      showBack
    />
  );
}

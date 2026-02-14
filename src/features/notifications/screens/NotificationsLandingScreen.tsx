import { useNavigation } from "@react-navigation/native";
import { AppLayout } from "@/layouts/AppLayout";
import { useAppSelector } from "@/store/hooks";
import { SubpageActionCard } from "@/ui/MenuCards";

export function NotificationsLandingScreen() {
  const navigation = useNavigation<any>();
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManage = role === "schoolAdmin" || role === "superAdmin";

  return (
    <AppLayout title="Notifications" subtitle="Choose an updates action">
      {canManage ? (
        <SubpageActionCard
          title="Manage Notifications"
          description="Publish announcements and update module settings."
          icon="megaphone-outline"
          colors={["#FFECCB", "#FFD99A"]}
          onPress={() => navigation.navigate("ManageNotifications")}
        />
      ) : null}
      <SubpageActionCard
        title="View Notifications"
        description="Read latest notices and mark them as read."
        icon="notifications-outline"
        colors={["#E6F4FF", "#CBE6FF"]}
        onPress={() => navigation.navigate("ViewNotifications")}
      />
    </AppLayout>
  );
}

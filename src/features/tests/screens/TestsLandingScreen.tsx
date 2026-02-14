import { useNavigation } from "@react-navigation/native";
import { AppLayout } from "@/layouts/AppLayout";
import { useAppSelector } from "@/store/hooks";
import { SubpageActionCard } from "@/ui/MenuCards";

export function TestsLandingScreen() {
  const navigation = useNavigation<any>();
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManage = role === "teacher" || role === "schoolAdmin" || role === "superAdmin";

  return (
    <AppLayout title="Tests" subtitle="Choose a tests action">
      {canManage ? (
        <SubpageActionCard
          title="Manage Tests"
          description="Create, schedule and update tests."
          icon="create-outline"
          colors={["#EEE6FF", "#D7C4FF"]}
          onPress={() => navigation.navigate("ManageTests")}
        />
      ) : null}
      <SubpageActionCard
        title="View Tests"
        description="Check upcoming and recent tests."
        icon="reader-outline"
        colors={["#E2EEFF", "#BFD8FF"]}
        onPress={() => navigation.navigate("ViewTests")}
      />
    </AppLayout>
  );
}

import { useNavigation } from "@react-navigation/native";
import { AppLayout } from "@/layouts/AppLayout";
import { useAppSelector } from "@/store/hooks";
import { SubpageActionCard } from "@/ui/MenuCards";

export function HomeworkLandingScreen() {
  const navigation = useNavigation<any>();
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManage = role === "teacher" || role === "schoolAdmin" || role === "superAdmin";

  return (
    <AppLayout title="Homework" subtitle="Choose a homework action">
      {canManage ? (
        <SubpageActionCard
          title="Manage Homework"
          description="Create, edit and publish assignments."
          icon="create-outline"
          colors={["#FFEFCF", "#FFDA8E"]}
          onPress={() => navigation.navigate("ManageHomework")}
        />
      ) : null}
      <SubpageActionCard
        title="View Homework"
        description="View assigned homework and due dates."
        icon="book-outline"
        colors={["#E8F0FF", "#C9DCFF"]}
        onPress={() => navigation.navigate("ViewHomework")}
      />
    </AppLayout>
  );
}

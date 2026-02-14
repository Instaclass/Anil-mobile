import { AppLayout } from "@/layouts/AppLayout";
import { useAppSelector } from "@/store/hooks";
import { SubpageActionCard } from "@/ui/MenuCards";
import { useNavigation } from "@react-navigation/native";

export function AttendanceLandingScreen() {
  const navigation = useNavigation<any>();
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManage = role === "teacher" || role === "schoolAdmin" || role === "superAdmin";

  return (
    <AppLayout title="Attendance" subtitle="Choose an attendance action">
      {canManage ? (
        <SubpageActionCard
          title="Mark Attendance"
          description="Mark students attendance for the day."
          icon="create-outline"
          colors={["#D9F8DE", "#AFEFC0"]}
          onPress={() => navigation.navigate("MarkAttendance")}
        />
      ) : null}
      <SubpageActionCard
        title="View Attendance"
        description="Check attendance records and reports."
        icon="bar-chart-outline"
        colors={["#D9EFFF", "#B9DBFF"]}
        onPress={() => navigation.navigate("ViewAttendance")}
      />
    </AppLayout>
  );
}

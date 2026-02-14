import { AttendanceScreen } from "@/features/attendance/screens/AttendanceScreen";
import { useAppSelector } from "@/store/hooks";

export function MarkAttendanceScreen() {
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManage = role === "teacher" || role === "schoolAdmin" || role === "superAdmin";

  if (!canManage) {
    return (
      <AttendanceScreen
        mode="view"
        title="View Attendance"
        subtitle="Check attendance records and reports"
        showBack
      />
    );
  }

  return (
    <AttendanceScreen
      mode="manage"
      title="Mark Attendance"
      subtitle="Mark students attendance for the day"
      showBack
    />
  );
}

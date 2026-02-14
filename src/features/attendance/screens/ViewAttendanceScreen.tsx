import { AttendanceScreen } from "@/features/attendance/screens/AttendanceScreen";

export function ViewAttendanceScreen() {
  return (
    <AttendanceScreen
      mode="view"
      title="View Attendance"
      subtitle="Check attendance records"
      showBack
    />
  );
}

import { TestsScreen } from "@/features/tests/screens/TestsScreen";
import { useAppSelector } from "@/store/hooks";

export function ManageTestsScreen() {
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManage = role === "teacher" || role === "schoolAdmin" || role === "superAdmin";

  if (!canManage) {
    return (
      <TestsScreen
        mode="view"
        layoutTitle="View Tests"
        layoutSubtitle="Check upcoming and recent tests"
        showBack
      />
    );
  }

  return (
    <TestsScreen
      mode="manage"
      layoutTitle="Manage Tests"
      layoutSubtitle="Schedule and update tests"
      showBack
    />
  );
}

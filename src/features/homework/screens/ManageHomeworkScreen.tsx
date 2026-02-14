import { HomeworkScreen } from "@/features/homework/screens/HomeworkScreen";
import { useAppSelector } from "@/store/hooks";

export function ManageHomeworkScreen() {
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManage = role === "teacher" || role === "schoolAdmin" || role === "superAdmin";

  if (!canManage) {
    return (
      <HomeworkScreen
        mode="view"
        layoutTitle="View Homework"
        layoutSubtitle="View assigned homework and due dates"
        showBack
      />
    );
  }

  return (
    <HomeworkScreen
      mode="manage"
      layoutTitle="Manage Homework"
      layoutSubtitle="Create and update homework"
      showBack
    />
  );
}

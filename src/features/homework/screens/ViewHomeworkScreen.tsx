import { HomeworkScreen } from "@/features/homework/screens/HomeworkScreen";

export function ViewHomeworkScreen() {
  return (
    <HomeworkScreen
      mode="view"
      layoutTitle="View Homework"
      layoutSubtitle="Browse published assignments"
      showBack
    />
  );
}

import { TestsScreen } from "@/features/tests/screens/TestsScreen";

export function ViewTestsScreen() {
  return (
    <TestsScreen
      mode="view"
      layoutTitle="View Tests"
      layoutSubtitle="Browse scheduled tests"
      showBack
    />
  );
}

export type AppModuleKey =
  | "dashboard"
  | "attendance"
  | "homework"
  | "tests"
  | "notifications";

export const APP_MODULES: Record<AppModuleKey, string> = {
  dashboard: "Dashboard",
  attendance: "Attendance",
  homework: "Homework",
  tests: "Tests",
  notifications: "Notifications",
};

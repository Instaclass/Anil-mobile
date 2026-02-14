export type AppRole = "schoolAdmin" | "superAdmin" | "teacher" | "student" | "user";

export type RoleControlGroup = {
  group: string;
  items: string[];
};

const schoolAdminControls: RoleControlGroup[] = [
  { group: "Academic Setup", items: ["Academic Years", "Grades & Sections", "Subject Catalog", "Class Teacher Overview", "Academic Rollover", "Student Promotion", "Student Mapping", "Teacher Mapping"] },
  { group: "Admissions", items: ["Manage Students", "Manage Teachers", "Manage Staffs"] },
  { group: "People Management", items: ["Students", "Teachers", "Staff"] },
  { group: "Teaching & Learning", items: ["Manage Timetable", "View Timetable", "Manage Attendance", "View Attendance", "Manage Homework", "View Homework", "Manage Diary", "View Diary", "Schedule & Define Tests", "View Tests", "Enter Results", "View Results", "Manage Notice Board", "View Notice Board", "Leave Requests"] },
  { group: "Communication", items: ["Manage Circulars", "View Circulars", "Notifications", "Notification Control", "Chat with Staff", "Manage Gate Pass", "View Gate Pass"] },
  { group: "Calendar & Events", items: ["Holiday Calendar", "Manage Events", "View Events", "Manage Meetings", "View Meetings"] },
  { group: "Fees & Finance", items: ["Fee Benchmark", "Collect Fees", "Receipts"] },
  { group: "Documents & Media", items: ["Manage Gallery", "View Gallery", "Upload Documents", "List Documents"] },
  { group: "Settings", items: ["School Profile", "Profile Settings", "Roles & Permissions", "Module Control"] },
];

const superAdminControls: RoleControlGroup[] = [
  ...schoolAdminControls,
  { group: "Super Admin", items: ["Tenant Onboarding", "Cross-tenant Visibility", "Platform-level Controls"] },
];

const teacherControls: RoleControlGroup[] = [
  { group: "Teaching & Learning", items: ["View Timetable", "Attendance", "Manage Homework", "View Homework", "Post Diary", "Diary History", "Schedule & Define Tests", "Enter Results", "View Tests", "View Results", "Manage Notice Board", "View Notice Board", "Leave Requests"] },
  { group: "People Management", items: ["Students"] },
  { group: "Communication", items: ["Chat with Staff"] },
  { group: "Calendar & Events", items: ["Holiday Calendar", "Events", "Meetings (PTM)"] },
  { group: "Documents", items: ["Upload Documents", "List Documents"] },
  { group: "Settings", items: ["Profile Settings"] },
];

const studentControls: RoleControlGroup[] = [
  { group: "Teaching & Learning", items: ["View Timetable", "View Attendance", "View Homework", "Diary History", "View Tests", "View Results", "Notice Board", "Leave Requests"] },
  { group: "Communication", items: ["View Circulars", "Notifications", "Chat with Staff", "View Gate Pass"] },
  { group: "Calendar & Events", items: ["Holiday Calendar", "View Events", "View Meetings"] },
  { group: "Fees & Finance", items: ["Receipts"] },
  { group: "Documents & Media", items: ["View Gallery", "List Documents"] },
  { group: "Settings", items: ["Profile Settings"] },
];

export function getRoleControls(role?: string): RoleControlGroup[] {
  switch (role as AppRole) {
    case "schoolAdmin":
      return schoolAdminControls;
    case "superAdmin":
      return superAdminControls;
    case "teacher":
      return teacherControls;
    case "student":
      return studentControls;
    default:
      return [{ group: "General", items: ["Dashboard"] }];
  }
}


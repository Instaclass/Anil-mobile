import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  adminDashboardDataApi,
  attendanceSheetApi,
  teacherDashboardDataApi,
  studentDashboardDataApi,
} from "@/services/api/endpoints";
import { toMessage } from "@/utils/error";

type MetricTone = "default" | "primary" | "success" | "danger";

export type DashboardMetric = {
  id: string;
  label: string;
  value: string;
  helper?: string;
  tone?: MetricTone;
};

export type DashboardSection = {
  id: string;
  title: string;
  metrics: DashboardMetric[];
};

type DashboardState = {
  subtitle: string;
  sections: DashboardSection[];
  isLoading: boolean;
  error: string | null;
};

const initialState: DashboardState = {
  subtitle: "",
  sections: [],
  isLoading: false,
  error: null,
};

const asArray = <T>(value: unknown): T[] => {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object" && Array.isArray((value as any).items)) {
    return (value as any).items as T[];
  }
  return [];
};

const toNumber = (value: unknown) => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

const formatINR = (value: number) => `Rs ${Math.max(0, value).toLocaleString("en-IN")}`;
const todayIso = () => new Date().toISOString().slice(0, 10);

const parseDateValue = (value: unknown) => {
  if (!value) return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
};

const countUpcomingTests = (items: any[]) => {
  const now = new Date();
  return items.filter((item) => {
    const date =
      parseDateValue(item?.date) ??
      parseDateValue(item?.testDate) ??
      parseDateValue(item?.scheduledDate);
    return date ? date.getTime() >= now.getTime() : false;
  }).length;
};

const aggregateAttendance = async (scopes: Array<{ classId: string; section: string }>) => {
  const validScopes = scopes.filter((scope) => scope.classId && scope.section);
  if (!validScopes.length) {
    return {
      total: 0,
      present: 0,
      absent: 0,
      leave: 0,
      unmarked: 0,
      markedScopes: 0,
      totalScopes: 0,
    };
  }

  const responses = await Promise.all(
    validScopes.map((scope) =>
      attendanceSheetApi({
        classId: scope.classId,
        section: scope.section,
        date: todayIso(),
      }).catch(() => null)
    )
  );

  return responses.reduce(
    (acc, row: any) => {
      if (!row) return acc;
      const summary = row?.summary ?? {};
      acc.total += toNumber(summary.total);
      acc.present += toNumber(summary.Present);
      acc.absent += toNumber(summary.Absent);
      acc.leave += toNumber(summary.Leave);
      acc.unmarked += toNumber(summary.Unmarked);
      if (row?.attendance?.id) acc.markedScopes += 1;
      return acc;
    },
    {
      total: 0,
      present: 0,
      absent: 0,
      leave: 0,
      unmarked: 0,
      markedScopes: 0,
      totalScopes: validScopes.length,
    }
  );
};

export const fetchDashboard = createAsyncThunk(
  "dashboard/fetch",
  async (_, { rejectWithValue, getState }) => {
    const state = getState() as { auth?: { user?: { role?: string } } };
    const role = state.auth?.user?.role ?? "user";

    try {
      if (role === "schoolAdmin" || role === "superAdmin") {
        const payload = await adminDashboardDataApi();
        const students = asArray(payload.students);
        const teachers = asArray(payload.teachers);
        const staff = asArray(payload.staff);
        const classes = asArray(payload.classes);
        const tests = asArray((payload.tests as any)?.items ?? payload.tests);
        const homework = asArray((payload.homework as any)?.items ?? payload.homework);
        const feeTypes = asArray((payload.feeTypes as any)?.items ?? payload.feeTypes);
        const notices = asArray((payload.notices as any)?.items ?? payload.notices);
        const circulars = asArray((payload.circulars as any)?.items ?? payload.circulars);
        const events = asArray((payload.events as any)?.items ?? payload.events);
        const ptm = asArray((payload.ptm as any)?.items ?? payload.ptm);
        const holidays = asArray((payload.holidays as any)?.items ?? payload.holidays);
        const upcomingTests = countUpcomingTests(tests);
        const adminScopes = classes.flatMap((klass: any) => {
          const classId = String(klass?._id ?? klass?.id ?? "");
          return asArray<string>(klass?.sections).map((section) => ({
            classId,
            section: String(section ?? "").trim(),
          }));
        });
        const attendance = await aggregateAttendance(adminScopes);

        return {
          subtitle: "SchoolAdmin Dashboard",
          sections: [
            {
              id: "attendance",
              title: "Attendance And Upcoming Tests",
              metrics: [
                {
                  id: "markedScopes",
                  label: "Attendance Marked",
                  value: `${attendance.markedScopes}/${attendance.totalScopes}`,
                  helper: "Sections marked today",
                  tone: "primary",
                },
                { id: "present", label: "Present", value: String(attendance.present), tone: "success" },
                { id: "absent", label: "Absent", value: String(attendance.absent), tone: "danger" },
                { id: "upcomingTests", label: "Upcoming Tests", value: String(upcomingTests) },
              ],
            },
            {
              id: "core",
              title: "People And Classes",
              metrics: [
                { id: "students", label: "Students", value: String(students.length), tone: "primary" },
                { id: "teachers", label: "Teachers", value: String(teachers.length) },
                { id: "staff", label: "Staff", value: String(staff.length) },
                { id: "classes", label: "Classes", value: String(classes.length), helper: "Active academic year" },
              ],
            },
            {
              id: "academics",
              title: "Academic Overview",
              metrics: [
                { id: "tests", label: "Scheduled Tests", value: String(tests.length) },
                { id: "homework", label: "Homework", value: String(homework.length) },
                { id: "feeTypes", label: "Fee Types", value: String(feeTypes.length) },
              ],
            },
            {
              id: "updates",
              title: "Broadcast And Calendar",
              metrics: [
                { id: "notices", label: "Notices", value: String(notices.length) },
                { id: "circulars", label: "Circulars", value: String(circulars.length) },
                { id: "events", label: "Events", value: String(events.length) },
                { id: "ptm", label: "PTM", value: String(ptm.length) },
                { id: "holidays", label: "Holidays", value: String(holidays.length) },
              ],
            },
          ] as DashboardSection[],
        };
      }

      if (role === "teacher") {
        const payload = await teacherDashboardDataApi();
        const dashboard = (payload.dashboard ?? {}) as any;
        const assignments = asArray(dashboard.assignments);
        const tests = asArray((payload.tests as any)?.items ?? payload.tests);
        const events = asArray((payload.events as any)?.items ?? payload.events);
        const upcomingTests = countUpcomingTests(tests);
        const attendanceScopes = assignments.map((row: any) => ({
          classId: String(row?.gradeId ?? row?.classId ?? row?.class ?? ""),
          section: String(row?.sectionName ?? row?.section ?? "").trim(),
        }));
        const attendance = await aggregateAttendance(attendanceScopes);

        const uniqueGrades = new Set<string>();
        const uniqueSections = new Set<string>();
        let subjectsCount = 0;
        let classTeacherCount = 0;

        assignments.forEach((row: any) => {
          const grade = String(row?.gradeName ?? row?.grade ?? "").trim();
          const section = String(row?.sectionName ?? row?.section ?? "").trim();
          if (grade) uniqueGrades.add(grade);
          if (section) uniqueSections.add(section);
          if (row?.isClassTeacher) classTeacherCount += 1;
          subjectsCount += asArray(row?.subjects).length;
        });

        const leavesPreview = dashboard?.leavesPreview ?? {};
        const pendingLeaves = toNumber(leavesPreview?.countPending);
        const teacherName = String(dashboard?.teacher?.name ?? "Teacher");

        return {
          subtitle: `${teacherName} Dashboard`,
          sections: [
            {
              id: "attendance",
              title: "Attendance And Upcoming Tests",
              metrics: [
                {
                  id: "attendanceMarked",
                  label: "Attendance Marked",
                  value: `${attendance.markedScopes}/${attendance.totalScopes}`,
                  helper: "My sections today",
                  tone: "primary",
                },
                { id: "present", label: "Present", value: String(attendance.present), tone: "success" },
                { id: "absent", label: "Absent", value: String(attendance.absent), tone: "danger" },
                { id: "upcomingTests", label: "Upcoming Tests", value: String(upcomingTests) },
              ],
            },
            {
              id: "scope",
              title: "My Teaching Scope",
              metrics: [
                {
                  id: "assignedClasses",
                  label: "Assignments",
                  value: String(assignments.length),
                  tone: "primary",
                },
                { id: "grades", label: "Grades", value: String(uniqueGrades.size) },
                { id: "sections", label: "Sections", value: String(uniqueSections.size) },
                { id: "subjects", label: "Subjects", value: String(subjectsCount) },
              ],
            },
            {
              id: "classTeacher",
              title: "Teacher Workload",
              metrics: [
                { id: "classTeacher", label: "Class Teacher", value: String(classTeacherCount) },
                {
                  id: "pendingLeaves",
                  label: "Leave Requests",
                  value: String(pendingLeaves),
                  helper: "Pending approvals",
                  tone: pendingLeaves > 0 ? "danger" : "success",
                },
              ],
            },
            {
              id: "schedule",
              title: "Upcoming",
              metrics: [
                { id: "tests", label: "Tests", value: String(upcomingTests) },
                { id: "events", label: "Events", value: String(events.length) },
              ],
            },
          ] as DashboardSection[],
        };
      }

      if (role === "student") {
        const payload = await studentDashboardDataApi();
        const home = (payload.home ?? {}) as any;
        const homework = asArray((payload.homework as any)?.items ?? payload.homework);
        const tests = asArray(
          (payload.tests as any)?.tests ?? (payload.tests as any)?.items ?? payload.tests
        );
        const notices = asArray((payload.notices as any)?.items ?? payload.notices);
        const circulars = asArray((payload.circulars as any)?.items ?? payload.circulars);
        const events = asArray((payload.events as any)?.items ?? payload.events);
        const holidays = asArray((payload.holidays as any)?.items ?? payload.holidays);
        const ptm = asArray((payload.ptm as any)?.items ?? payload.ptm);
        const timetableItems = asArray((payload.timetable as any)?.items);
        const timetableEntries = asArray((timetableItems[0] as any)?.entries);
        const leaves = asArray(home?.leaves);
        const receipts = asArray((payload.receipts as any)?.items ?? payload.receipts);
        const feeTypes = asArray((payload.feeTypes as any)?.items ?? payload.feeTypes);

        const totalDue = feeTypes.reduce<number>(
          (sum, item: any) => sum + toNumber(item?.amount),
          0
        );
        const paid = receipts.reduce<number>(
          (sum, item: any) => sum + toNumber(item?.amount),
          0
        );
        const pending = Math.max(0, totalDue - paid);
        const upcomingTests = countUpcomingTests(tests);
        const approvedLeaves = leaves.filter((x: any) =>
          String(x?.status ?? "").toLowerCase().includes("approved")
        ).length;
        const pendingLeaves = leaves.filter((x: any) =>
          String(x?.status ?? "").toLowerCase().includes("pending")
        ).length;

        const studentName = String(home?.student?.fullName ?? "Student");
        const grade = String(home?.classInfo?.grade ?? home?.student?.classGrade ?? "-");
        const section = String(home?.classInfo?.section ?? home?.student?.section ?? "");
        const classId = String(home?.classInfo?.id ?? "");
        const studentId = String(home?.student?.id ?? "");
        const attendanceSheet =
          classId && section
            ? await attendanceSheetApi({ classId, section, date: todayIso() }).catch(() => null)
            : null;
        const studentAttendance = asArray<any>(attendanceSheet?.students).find(
          (row: any) => String(row?.id ?? "") === studentId
        );
        const attendanceStatus = String(studentAttendance?.status ?? "Unmarked");

        return {
          subtitle: `${studentName} | ${grade}${section ? `-${section}` : ""}`,
          sections: [
            {
              id: "attendance",
              title: "Attendance And Upcoming Tests",
              metrics: [
                { id: "todayAttendance", label: "Today Attendance", value: attendanceStatus, tone: "primary" },
                { id: "upcomingTests", label: "Upcoming Tests", value: String(upcomingTests) },
              ],
            },
            {
              id: "academics",
              title: "Academic Snapshot",
              metrics: [
                { id: "periods", label: "Today Periods", value: String(timetableEntries.length) },
                { id: "homework", label: "Homework", value: String(homework.length), tone: "primary" },
                { id: "tests", label: "Upcoming Tests", value: String(upcomingTests) },
              ],
            },
            {
              id: "leaves",
              title: "Leave Summary",
              metrics: [
                { id: "leaveTotal", label: "Applied", value: String(leaves.length) },
                { id: "leaveApproved", label: "Approved", value: String(approvedLeaves), tone: "success" },
                { id: "leavePending", label: "Pending", value: String(pendingLeaves), tone: pendingLeaves > 0 ? "danger" : "default" },
              ],
            },
            {
              id: "updates",
              title: "Updates",
              metrics: [
                { id: "notices", label: "Notices", value: String(notices.length) },
                { id: "circulars", label: "Circulars", value: String(circulars.length) },
                { id: "events", label: "Events", value: String(events.length) },
                { id: "holidays", label: "Holidays", value: String(holidays.length) },
                { id: "ptm", label: "PTM", value: String(ptm.length) },
              ],
            },
            {
              id: "fees",
              title: "Fees",
              metrics: [
                { id: "feeDue", label: "Total Due", value: formatINR(totalDue) },
                { id: "feePaid", label: "Paid", value: formatINR(paid), tone: "success" },
                { id: "feePending", label: "Pending", value: formatINR(pending), tone: pending > 0 ? "danger" : "default" },
              ],
            },
          ] as DashboardSection[],
        };
      }

      return {
        subtitle: "Dashboard",
        sections: [
          {
            id: "default",
            title: "Overview",
            metrics: [{ id: "none", label: "Modules", value: "No role-specific dashboard data." }],
          },
        ] as DashboardSection[],
      };
    } catch (error) {
      return rejectWithValue(toMessage(error));
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.subtitle = action.payload.subtitle;
        state.sections = action.payload.sections;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? "Failed to load dashboard.";
      });
  },
});

export default dashboardSlice.reducer;

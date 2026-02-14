import { apiClient } from "@/services/api/client";
import { env } from "@/config/env";
import { getAccessToken } from "@/services/storage/secureStorage";

export type LoginPayload = {
  email?: string;
  admissionNumber?: string;
  password: string;
  role: "teacher" | "schoolAdmin" | "superAdmin" | "student";
};

export async function loginApi(payload: LoginPayload) {
  if (payload.role === "student") {
    const admissionNumber = String(payload.admissionNumber ?? payload.email ?? "").trim();
    const { data } = await apiClient.post<{
      token?: string;
      accessToken?: string;
      user?: Record<string, unknown>;
    }>("/api/students/login", {
      admissionNumber,
      password: payload.password,
    });
    return {
      accessToken: data.accessToken ?? data.token ?? "",
      user: data.user,
    };
  }

  try {
    const { data } = await apiClient.post<{
      token?: string;
      accessToken?: string;
      user?: Record<string, unknown>;
    }>("/api/roles/login", payload);
    return {
      accessToken: data.accessToken ?? data.token ?? "",
      user: data.user,
    };
  } catch (error) {
    // Legacy teacher auth flow
    if (payload.role !== "teacher") throw error;
    const { data } = await apiClient.post<{
      accessToken: string;
      refreshToken?: string;
    }>("/api/auth/login", {
      email: payload.email,
      password: payload.password,
    });
    return {
      accessToken: data.accessToken,
    };
  }
}

export async function meApi() {
  try {
    const { data } = await apiClient.get<{ user: Record<string, unknown> }>(
      "/api/roles/me"
    );
    return data.user;
  } catch {
    const { data } = await apiClient.get<{ user: Record<string, unknown> }>(
      "/api/auth/me"
    );
    return data.user;
  }
}

export async function dashboardApi() {
  const { data } = await apiClient.get("/api/me/dashboard");
  return data;
}

export async function adminDashboardDataApi() {
  const [
    classesRes,
    studentsRes,
    teachersRes,
    staffRes,
    testsRes,
    homeworkRes,
    feeTypesRes,
    noticesRes,
    circularsRes,
    eventsRes,
    ptmRes,
    holidaysRes,
  ] = await Promise.all([
    apiClient.get("/api/ay-classes", { params: { ay: "active", includeCT: true } }),
    apiClient.get("/api/students"),
    apiClient.get("/api/teachers"),
    apiClient.get("/api/staff"),
    apiClient.get("/api/tests", { params: { limit: 20, hasSchedule: true } }),
    apiClient.get("/api/homework", { params: {} }),
    apiClient.get("/api/fees/types").catch(() => ({ data: { items: [] } })),
    apiClient.get("/api/notices", { params: { limit: 10, page: 1 } }),
    apiClient.get("/api/circulars", { params: { limit: 10, page: 1 } }),
    apiClient.get("/api/events", { params: { limit: 10, page: 1 } }),
    apiClient.get("/api/ptm", { params: { limit: 10, page: 1 } }).catch(() => ({ data: [] })),
    apiClient.get("/api/holidays", { params: { active: true } }),
  ]);
  return {
    classes: classesRes.data,
    students: studentsRes.data,
    teachers: teachersRes.data,
    staff: staffRes.data,
    tests: testsRes.data,
    homework: homeworkRes.data,
    feeTypes: feeTypesRes.data,
    notices: noticesRes.data,
    circulars: circularsRes.data,
    events: eventsRes.data,
    ptm: ptmRes.data,
    holidays: holidaysRes.data,
  };
}

export async function teacherDashboardDataApi() {
  const [dashboardRes, metaRes, eventsRes, testsRes] = await Promise.all([
    apiClient.get("/api/me/dashboard"),
    apiClient.get("/api/teacher-classes/meta"),
    apiClient.get("/api/events", { params: { limit: 10, page: 1 } }),
    apiClient.get("/api/tests", { params: { limit: 20, hasSchedule: true } }),
  ]);
  return {
    dashboard: dashboardRes.data,
    meta: metaRes.data,
    events: eventsRes.data,
    tests: testsRes.data,
  };
}

export async function studentDashboardDataApi() {
  const [homeRes, testsRes, noticesRes, circularsRes, eventsRes, holidaysRes, ptmRes] =
    await Promise.all([
    apiClient.get("/api/students/home"),
    apiClient.get("/api/tests/schedule/my"),
    apiClient.get("/api/notices", { params: { limit: 10, page: 1 } }),
    apiClient.get("/api/circulars", { params: { limit: 10, page: 1 } }),
    apiClient.get("/api/events", { params: { limit: 10, page: 1 } }),
    apiClient.get("/api/holidays", { params: { active: true } }),
    apiClient.get("/api/ptm", { params: { limit: 10, page: 1 } }).catch(() => ({ data: [] })),
  ]);

  const grade =
    homeRes.data?.classInfo?.grade ?? homeRes.data?.student?.classGrade ?? undefined;
  const section =
    homeRes.data?.classInfo?.section ?? homeRes.data?.student?.section ?? undefined;
  const classId = homeRes.data?.classInfo?.id ?? undefined;
  const studentId = homeRes.data?.student?.id ?? undefined;

  const [homeworkRes, timetableRes, receiptsRes, feeTypesRes] = await Promise.all([
    apiClient.get("/api/homework", { params: { grade, section } }),
    classId && section
      ? apiClient
          .get("/api/timetables", { params: { classId, section } })
          .catch(() => ({ data: { items: [] } }))
      : Promise.resolve({ data: { items: [] } }),
    studentId
      ? apiClient
          .get("/api/fees/receipts", { params: { studentId, limit: 100 } })
          .catch(() => ({ data: { items: [] } }))
      : Promise.resolve({ data: { items: [] } }),
    grade
      ? apiClient
          .get("/api/fees/types", { params: { grade, section } })
          .catch(() => ({ data: { items: [] } }))
      : Promise.resolve({ data: { items: [] } }),
  ]);

  return {
    home: homeRes.data,
    homework: homeworkRes.data,
    tests: testsRes.data,
    notices: noticesRes.data,
    circulars: circularsRes.data,
    events: eventsRes.data,
    holidays: holidaysRes.data,
    ptm: ptmRes.data,
    timetable: timetableRes.data,
    receipts: receiptsRes.data,
    feeTypes: feeTypesRes.data,
  };
}

export async function notificationsApi() {
  const { data } = await apiClient.get("/api/notifications");
  return data;
}

export async function createNotificationApi(payload: {
  title: string;
  message: string;
  type?: string;
  priority?: string;
  link?: string;
  tags?: string[];
  audience?: {
    roles?: string[];
    userIds?: string[];
    grades?: string[];
    sections?: string[];
  };
}) {
  const { data } = await apiClient.post("/api/notifications", payload);
  return data;
}

export async function markNotificationReadApi(id: string) {
  const { data } = await apiClient.patch(`/api/notifications/${id}/read`);
  return data;
}

export async function markAllNotificationsReadApi() {
  const { data } = await apiClient.post("/api/notifications/mark-all-read");
  return data;
}

export async function getNotificationSettingsApi() {
  const { data } = await apiClient.get("/api/notifications/settings");
  return data;
}

export async function updateNotificationSettingsApi(modules: Record<string, boolean>) {
  const { data } = await apiClient.put("/api/notifications/settings", { modules });
  return data;
}

export async function registerPushDeviceApi(payload: {
  token: string;
  platform?: "ios" | "android" | "web" | "unknown";
  appVersion?: string;
}) {
  const { data } = await apiClient.post("/api/push-devices/register", payload);
  return data;
}

export async function deactivatePushDeviceApi(token: string) {
  const { data } = await apiClient.post("/api/push-devices/deactivate", { token });
  return data;
}

export async function attendanceApi() {
  const { data } = await apiClient.get("/api/attendance/meta");
  return data;
}

export async function attendanceSheetApi(params: {
  classId: string;
  section: string;
  date: string;
}) {
  const { data } = await apiClient.get("/api/attendance/students", { params });
  return data;
}

export async function saveAttendanceApi(payload: {
  classId: string;
  section: string;
  date: string;
  mode: "draft" | "submitted";
  entries: Array<{ id: string; status: string; note?: string }>;
}) {
  const { data } = await apiClient.post("/api/attendance", payload);
  return data;
}

export async function homeworkApi() {
  const { data } = await apiClient.get("/api/homework");
  return data;
}

export async function homeworkMetaApi() {
  const { data } = await apiClient.get("/api/homework/meta");
  return data;
}

export async function createHomeworkApi(payload: {
  classId: string;
  grade: string;
  section: string;
  subject: { _id: string; name: string; code?: string };
  title: string;
  description?: string;
  dueDate: string;
  attachments?: Array<{ label?: string; url?: string; kind?: "file" | "link" }>;
  status?: "draft" | "published" | "archived";
  enableSubmit?: boolean;
}) {
  const { data } = await apiClient.post("/api/homework", payload);
  return data;
}

export async function updateHomeworkApi(
  id: string,
  payload: {
    title?: string;
    description?: string;
    dueDate?: string;
    attachments?: Array<{ label?: string; url?: string; kind?: "file" | "link" }>;
    status?: "draft" | "published" | "archived";
    enableSubmit?: boolean;
  }
) {
  const { data } = await apiClient.put(`/api/homework/${id}`, payload);
  return data;
}

export async function deleteHomeworkApi(id: string) {
  const { data } = await apiClient.delete(`/api/homework/${id}`);
  return data;
}

export async function uploadFileApi(
  file: { uri: string; name: string; type: string },
  folder = "homework"
) {
  const form = new FormData();
  form.append("file", file as any);
  form.append("folder", folder);
  const token = await getAccessToken();
  const base = env.apiBaseUrl.replace(/\/$/, "");
  const response = await fetch(`${base}/api/uploads`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  });
  const data = await response.json().catch(() => ({} as any));
  if (!response.ok) {
    const serverMessage =
      typeof data?.message === "string" ? data.message : `Upload failed (${response.status})`;
    throw new Error(serverMessage);
  }
  return {
    url: String(data?.data?.url ?? data?.url ?? ""),
    filename: String(data?.data?.filename ?? file.name),
  };
}

export async function testsApi(params?: {
  classId?: string;
  section?: string;
  type?: string;
  from?: string;
  to?: string;
  search?: string;
  hasSchedule?: boolean;
}) {
  const { data } = await apiClient.get("/api/tests", {
    params: {
      ...params,
      hasSchedule: params?.hasSchedule ? "true" : undefined,
    },
  });
  return data;
}

export async function testsMetaApi() {
  const { data } = await apiClient.get("/api/tests/meta");
  return data;
}

export async function studentTestsScheduleApi() {
  const { data } = await apiClient.get("/api/tests/schedule/my");
  return data;
}

export async function createTestApi(payload: {
  class: string;
  grade: string;
  section: string;
  subject: string;
  title: string;
  type: string;
  date?: string;
  description?: string;
  maxMarks?: number;
  passMarks?: number;
}) {
  const { data } = await apiClient.post("/api/tests", payload);
  return data;
}

export async function updateTestApi(
  id: string,
  payload: {
    title?: string;
    date?: string;
    description?: string;
    maxMarks?: number;
    passMarks?: number;
  }
) {
  const { data } = await apiClient.patch(`/api/tests/${id}`, payload);
  return data;
}

export async function deleteTestApi(id: string) {
  const { data } = await apiClient.delete(`/api/tests/${id}`);
  return data;
}

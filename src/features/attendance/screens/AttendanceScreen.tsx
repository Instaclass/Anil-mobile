import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { AppLayout } from "@/layouts/AppLayout";
import {
  attendanceApi,
  attendanceSheetApi,
  saveAttendanceApi,
} from "@/services/api/endpoints";
import { onModuleChanged } from "@/services/socket/realtime";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/ThemeContext";
import { AppButton } from "@/ui/AppButton";
import { AppCard } from "@/ui/AppCard";
import { AppDateField } from "@/ui/AppDateField";
import { AppInput } from "@/ui/AppInput";
import { AppSelect } from "@/ui/AppSelect";
import { AppText } from "@/ui/AppText";
import { EmptyState } from "@/ui/EmptyState";

type AttendanceMetaClass = {
  classId: string;
  grade: string;
  sections: string[];
};

type AttendanceRow = {
  id: string;
  name: string;
  rollNumber?: string;
  status: "Present" | "Absent" | "Leave" | "Unmarked";
  note?: string;
};

type AttendanceInfo = {
  id: string;
  status: "draft" | "submitted";
  submittedAt?: string;
  updatedAt?: string;
} | null;

type ViewMode = "today" | "yesterday" | "custom";

type AttendanceScreenProps = {
  mode?: "manage" | "view";
  title?: string;
  subtitle?: string;
  showBack?: boolean;
};

const normalizeDate = (value: string) => {
  const trimmed = (value || "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return "";
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(y, m - 1, d);
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d
  ) {
    return "";
  }
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
};

const shiftDate = (isoDate: string, offsetDays: number) => {
  const normalized = normalizeDate(isoDate);
  if (!normalized) return isoDate;
  const parts = normalized.split("-").map(Number);
  if (parts.length !== 3) return isoDate;
  const y = parts[0] ?? 0;
  const m = parts[1] ?? 0;
  const d = parts[2] ?? 0;
  if (!y || !m || !d) return isoDate;
  const next = new Date(y, m - 1, d);
  next.setDate(next.getDate() + offsetDays);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(
    next.getDate()
  ).padStart(2, "0")}`;
};

export function AttendanceScreen({
  mode = "manage",
  title = "Attendance",
  subtitle = "View and manage attendance",
  showBack = false,
}: AttendanceScreenProps) {
  const { theme } = useTheme();
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManageRole = role === "teacher" || role === "schoolAdmin" || role === "superAdmin";
  const canManage = canManageRole && mode === "manage";
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [meta, setMeta] = useState<AttendanceMetaClass[]>([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [date, setDate] = useState(normalizeDate(new Date().toISOString().slice(0, 10)));
  const [viewMode, setViewMode] = useState<ViewMode>("today");
  const [fromDate, setFromDate] = useState(normalizeDate(new Date().toISOString().slice(0, 10)));
  const [toDate, setToDate] = useState(normalizeDate(new Date().toISOString().slice(0, 10)));
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "Present" | "Absent" | "Leave" | "Unmarked"
  >("all");
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [attendanceInfo, setAttendanceInfo] = useState<AttendanceInfo>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedClass = useMemo(
    () => meta.find((m) => m.classId === selectedClassId) ?? null,
    [meta, selectedClassId]
  );
  const isSubmitted = attendanceInfo?.status === "submitted";

  const effectiveViewDate = useMemo(() => {
    if (viewMode === "today") return date;
    if (viewMode === "yesterday") return shiftDate(date, -1);
    return normalizeDate(fromDate) || normalizeDate(toDate) || date;
  }, [date, fromDate, toDate, viewMode]);

  const classOptions = useMemo(
    () => meta.map((m) => ({ value: m.classId, label: `Grade ${m.grade}` })),
    [meta]
  );
  const sectionOptions = useMemo(
    () => (selectedClass?.sections ?? []).map((sec) => ({ value: sec, label: sec })),
    [selectedClass]
  );

  const loadMeta = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await attendanceApi();
      const classes = Array.isArray(data?.classes) ? data.classes : [];
      setMeta(classes);
      if (!selectedClassId && classes.length) {
        setSelectedClassId(classes[0].classId);
        setSelectedSection(classes[0].sections?.[0] ?? "");
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load attendance.");
    } finally {
      setLoading(false);
    }
  };

  const loadSheet = async () => {
    if (!selectedClassId || !selectedSection) return;
    try {
      setLoading(true);
      setError(null);
      const sheetDate = mode === "view" ? effectiveViewDate : date;
      const normalizedSheetDate = normalizeDate(sheetDate);
      if (!normalizedSheetDate) {
        setRows([]);
        setAttendanceInfo(null);
        setError("Use a valid date in YYYY-MM-DD format.");
        return;
      }
      const data = await attendanceSheetApi({
        classId: selectedClassId,
        section: selectedSection,
        date: normalizedSheetDate,
      });
      const students = Array.isArray(data?.students) ? data.students : [];
      setRows(
        students.map((s: any) => ({
          id: String(s.id),
          name: String(s.name ?? "Student"),
          rollNumber: s.rollNumber ? String(s.rollNumber) : "",
          status: (s.status ?? "Unmarked") as AttendanceRow["status"],
          note: s.note ? String(s.note) : "",
        }))
      );
      setAttendanceInfo(
        data?.attendance
          ? {
              id: String(data.attendance.id),
              status: data.attendance.status === "submitted" ? "submitted" : "draft",
              submittedAt: data.attendance.submittedAt ? String(data.attendance.submittedAt) : "",
              updatedAt: data.attendance.updatedAt ? String(data.attendance.updatedAt) : "",
            }
          : null
      );
    } catch (e: unknown) {
      setRows([]);
      setAttendanceInfo(null);
      setError(e instanceof Error ? e.message : "Failed to load sheet.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMeta();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void loadSheet();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClassId, selectedSection, date, mode, viewMode, fromDate, toDate]);

  useEffect(() => {
    let off: (() => void) | undefined;
    void onModuleChanged((evt) => {
      if (evt?.module !== "attendance") return;
      const scope = evt.scope || {};
      if (scope.classId && selectedClassId && String(scope.classId) !== String(selectedClassId)) return;
      if (
        scope.section &&
        selectedSection &&
        String(scope.section).toLowerCase() !== String(selectedSection).toLowerCase()
      )
        return;
      const watchedDate = mode === "view" ? effectiveViewDate : date;
      if (scope.date && watchedDate && String(scope.date) !== String(watchedDate)) return;
      void loadSheet();
    }).then((cleanup) => {
      off = cleanup;
    });
    return () => {
      if (off) off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClassId, selectedSection, date, mode, effectiveViewDate]);

  const changeStatus = (id: string, status: AttendanceRow["status"]) => {
    if (!canManage || isSubmitted) return;
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, status } : row)));
  };

  const saveSheet = async (saveMode: "draft" | "submitted") => {
    if (!selectedClassId || !selectedSection || !canManage) return;
    if (isSubmitted) {
      setError("Attendance is already submitted for this grade, section and date.");
      return;
    }
    const normalized = normalizeDate(date);
    if (!normalized) {
      setError("Use a valid date in YYYY-MM-DD format.");
      return;
    }
    try {
      setSaving(true);
      setError(null);
      await saveAttendanceApi({
        classId: selectedClassId,
        section: selectedSection,
        date: normalized,
        mode: saveMode,
        entries: rows.map((row) => ({
          id: row.id,
          status: row.status,
          note: row.note ?? "",
        })),
      });
      await loadSheet();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (!query) return true;
      const roll = String(row.rollNumber || "").toLowerCase();
      return row.name.toLowerCase().includes(query) || roll.includes(query);
    });
  }, [rows, search, statusFilter]);

  const summary = useMemo(
    () =>
      rows.reduce(
        (acc, row) => {
          acc.total += 1;
          if (row.status === "Present") acc.present += 1;
          if (row.status === "Absent") acc.absent += 1;
          if (row.status === "Leave") acc.leave += 1;
          if (row.status === "Unmarked") acc.unmarked += 1;
          return acc;
        },
        { total: 0, present: 0, absent: 0, leave: 0, unmarked: 0 }
      ),
    [rows]
  );

  return (
    <AppLayout title={title} subtitle={subtitle} scroll={false} showBack={showBack}>
      <FlatList
        data={mode === "view" ? filteredRows : rows}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => {
              void loadMeta();
              void loadSheet();
            }}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <AppCard style={{ marginBottom: 10 }}>
              {mode === "view" ? (
                <AppSelect
                  label="View Mode"
                  value={viewMode}
                  options={[
                    { label: "Today", value: "today" },
                    { label: "Yesterday", value: "yesterday" },
                    { label: "Custom View", value: "custom" },
                  ]}
                  onChange={(next) => setViewMode(next as ViewMode)}
                />
              ) : null}

              <View style={{ marginTop: mode === "view" ? 10 : 0 }}>
                <AppSelect
                  label="Grade"
                  value={selectedClassId}
                  options={classOptions}
                  placeholder="Select grade"
                  onChange={(next) => {
                    setSelectedClassId(next);
                    const cls = meta.find((m) => m.classId === next);
                    setSelectedSection(cls?.sections?.[0] ?? "");
                  }}
                />
              </View>

              <View style={{ marginTop: 10 }}>
                <AppSelect
                  label="Section"
                  value={selectedSection}
                  options={sectionOptions}
                  placeholder="Select section"
                  onChange={setSelectedSection}
                />
              </View>

              <View style={{ marginTop: 10 }}>
                {mode === "view" && viewMode === "custom" ? (
                  <View style={styles.customDateRow}>
                    <View style={{ flex: 1 }}>
                      <AppDateField label="From Date" value={fromDate} onChange={setFromDate} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppDateField label="To Date" value={toDate} onChange={setToDate} />
                    </View>
                  </View>
                ) : (
                  <AppDateField
                    label="Date"
                    value={mode === "view" ? effectiveViewDate : date}
                    onChange={(next) => {
                      if (mode === "view") {
                        setDate(next);
                        setViewMode("today");
                      } else {
                        setDate(next);
                      }
                    }}
                  />
                )}
              </View>

              {mode === "view" ? (
                <>
                  <View style={{ marginTop: 10 }}>
                    <AppText bold style={{ marginBottom: 6 }}>
                      Search Student
                    </AppText>
                    <AppInput
                      placeholder="Search by name or roll"
                      value={search}
                      onChangeText={setSearch}
                    />
                  </View>
                  <View style={{ marginTop: 10 }}>
                    <AppSelect
                      label="Status"
                      value={statusFilter}
                      onChange={(v) =>
                        setStatusFilter(v as "all" | "Present" | "Absent" | "Leave" | "Unmarked")
                      }
                      options={[
                        { label: "All", value: "all" },
                        { label: "Present", value: "Present" },
                        { label: "Absent", value: "Absent" },
                        { label: "Leave", value: "Leave" },
                        { label: "Unmarked", value: "Unmarked" },
                      ]}
                    />
                  </View>
                  <View
                    style={[
                      styles.summaryRow,
                      {
                        borderColor: theme.colors.border,
                        backgroundColor: theme.colors.surface,
                      },
                    ]}
                  >
                    <AppText bold>Attendance Summary</AppText>
                    <AppText>Present: {summary.present}</AppText>
                    <AppText>Absent: {summary.absent}</AppText>
                    <AppText>Leave: {summary.leave}</AppText>
                  </View>
                </>
              ) : null}

              {canManage && isSubmitted ? (
                <AppText style={{ marginTop: 10, color: theme.colors.danger }}>
                  Already submitted. You cannot mark this attendance again.
                </AppText>
              ) : null}
              {error ? <AppText style={{ color: theme.colors.danger }}>{error}</AppText> : null}
            </AppCard>
          </View>
        }
        renderItem={({ item }) => (
          <AppCard style={{ marginBottom: 10 }}>
            <AppText bold>
              {item.rollNumber ? `${item.rollNumber}. ` : ""}
              {item.name}
            </AppText>
            <AppText muted>Status: {item.status}</AppText>
            {canManage ? (
              <>
                <AppText bold style={{ marginTop: 8 }}>
                  Mark Status
                </AppText>
                <View style={styles.chipWrap}>
                  {(["Present", "Absent", "Leave", "Unmarked"] as const).map((status) => (
                    <Pressable
                      key={`${item.id}-${status}`}
                      disabled={isSubmitted}
                      onPress={() => changeStatus(item.id, status)}
                      style={[
                        styles.chip,
                        {
                          borderColor: theme.colors.border,
                          backgroundColor:
                            item.status === status ? theme.colors.primary : theme.colors.surface,
                          opacity: isSubmitted ? 0.6 : 1,
                        },
                      ]}
                    >
                      <AppText style={{ color: item.status === status ? "#FFF" : theme.colors.text }}>
                        {status}
                      </AppText>
                    </Pressable>
                  ))}
                </View>
              </>
            ) : null}
          </AppCard>
        )}
        ListFooterComponent={
          canManage ? (
            <View style={styles.footerWrap}>
              <View style={styles.actionRow}>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title="Save Draft"
                    loading={saving}
                    disabled={isSubmitted}
                    onPress={() => void saveSheet("draft")}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title="Submit"
                    loading={saving}
                    disabled={isSubmitted}
                    onPress={() => void saveSheet("submitted")}
                  />
                </View>
              </View>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <EmptyState title="No Attendance Data" hint="Select class/section and refresh." />
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    marginBottom: 6,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
  },
  footerWrap: {
    marginTop: 6,
    marginBottom: 18,
  },
  customDateRow: {
    flexDirection: "row",
    gap: 8,
  },
  summaryRow: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

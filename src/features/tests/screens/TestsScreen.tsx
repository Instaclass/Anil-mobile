import { useEffect, useMemo, useState } from "react";
import * as Print from "expo-print";
import * as FileSystem from "expo-file-system/legacy";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, FlatList, Platform, RefreshControl, StyleSheet, View } from "react-native";
import { AppLayout } from "@/layouts/AppLayout";
import {
  createTestApi,
  deleteTestApi,
  studentTestsScheduleApi,
  testsApi,
  testsMetaApi,
  updateTestApi,
} from "@/services/api/endpoints";
import { onModuleChanged } from "@/services/socket/realtime";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme/ThemeContext";
import { AppButton } from "@/ui/AppButton";
import { AppCard } from "@/ui/AppCard";
import { AppInput } from "@/ui/AppInput";
import { AppSelect } from "@/ui/AppSelect";
import { AppText } from "@/ui/AppText";
import { EmptyState } from "@/ui/EmptyState";

type GradeOption = {
  classId: string;
  grade: string;
  section: string;
};

type SubjectOption = {
  _id: string;
  name: string;
  code?: string;
};

type TestItem = {
  _id: string;
  title: string;
  type?: string;
  testLabel?: string;
  term?: string;
  date?: string;
  testDate?: string;
  startTime?: string;
  durationMins?: number | null;
  visibility?: string;
  hallTicketEnabled?: boolean;
  grade?: string;
  section?: string;
  subject?: string | { name?: string; code?: string };
};

type StudentScheduleResponse = {
  academicYear?: string;
  student?: {
    name?: string;
    grade?: string;
    section?: string;
    roll?: string | number;
    rollNumber?: string | number;
    admissionNo?: string;
    admissionNumber?: string;
    schoolName?: string;
  };
  tests?: TestItem[];
};

type TestsScreenProps = {
  mode?: "manage" | "view";
  layoutTitle?: string;
  layoutSubtitle?: string;
  showBack?: boolean;
};

const HALL_TICKET_DIR_URI_KEY = "@instaclass/hall_ticket_dir_uri";

export function TestsScreen({
  mode = "manage",
  layoutTitle = "Tests",
  layoutSubtitle = "Upcoming and recent tests",
  showBack = false,
}: TestsScreenProps) {
  const { theme } = useTheme();
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManageRole = role === "teacher" || role === "schoolAdmin" || role === "superAdmin";
  const canManage = canManageRole && mode === "manage";
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tests, setTests] = useState<TestItem[]>([]);
  const [gradeOptions, setGradeOptions] = useState<GradeOption[]>([]);
  const [subjectOptions, setSubjectOptions] = useState<SubjectOption[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [studentTicketInfo, setStudentTicketInfo] = useState<{
    name: string;
    grade: string;
    section: string;
    roll: string;
    admissionNo: string;
    schoolName: string;
    academicYear: string;
  } | null>(null);

  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("Unit Test");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [maxMarks, setMaxMarks] = useState("100");
  const [passMarks, setPassMarks] = useState("35");

  const classOptions = useMemo(() => {
    const map = new Map<string, { label: string; value: string }>();
    gradeOptions.forEach((g) => {
      if (!g.classId || map.has(g.classId)) return;
      map.set(g.classId, { label: `Grade ${g.grade}`, value: g.classId });
    });
    return Array.from(map.values());
  }, [gradeOptions]);

  const selectedClassRows = useMemo(
    () => gradeOptions.filter((g) => g.classId === selectedClassId),
    [gradeOptions, selectedClassId]
  );

  const sectionOptions = useMemo(
    () =>
      selectedClassRows
        .map((g) => String(g.section || "").trim())
        .filter(Boolean)
        .map((section) => ({ label: section, value: section })),
    [selectedClassRows]
  );

  const selectedGrade = useMemo(() => selectedClassRows[0]?.grade ?? "", [selectedClassRows]);
  useEffect(() => {
    void loadMeta();
    void loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let off: (() => void) | undefined;
    void onModuleChanged((evt) => {
      if (evt?.module !== "tests") return;
      const scope = evt.scope || {};
      if (scope.classId && selectedClassId && String(scope.classId) !== String(selectedClassId)) {
        return;
      }
      if (
        scope.section &&
        selectedSection &&
        String(scope.section).toLowerCase() !== String(selectedSection).toLowerCase()
      ) {
        return;
      }
      void loadList();
    }).then((cleanup) => {
      off = cleanup;
    });
    return () => {
      if (off) off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClassId, selectedSection]);

  const loadMeta = async () => {
    try {
      setLoading(true);
      const data = await testsMetaApi();
      const gradeData = Array.isArray(data?.gradeOptions) ? data.gradeOptions : [];
      const subjectData = Array.isArray(data?.subjectOptions) ? data.subjectOptions : [];
      setGradeOptions(gradeData);
      setSubjectOptions(subjectData);
      if (!selectedClassId && gradeData.length) {
        setSelectedClassId(String(gradeData[0].classId ?? ""));
        setSelectedSection(String(gradeData[0].section ?? ""));
      }
      if (!subjectId && subjectData.length) setSubjectId(subjectData[0]._id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load test meta.");
    } finally {
      setLoading(false);
    }
  };

  const loadList = async () => {
    try {
      setLoading(true);
      if (mode === "view" && role === "student") {
        const data = (await studentTestsScheduleApi()) as StudentScheduleResponse;
        const items = Array.isArray(data?.tests) ? data.tests : [];
        setTests(items);
        const student = data?.student ?? {};
        const roll = String(student.roll ?? student.rollNumber ?? "").trim();
        const admissionNo = String(student.admissionNo ?? student.admissionNumber ?? "").trim();
        setStudentTicketInfo({
          name: String(student.name ?? "Student"),
          grade: String(student.grade ?? ""),
          section: String(student.section ?? ""),
          roll,
          admissionNo,
          schoolName: String(student.schoolName ?? "My School"),
          academicYear: String(data?.academicYear ?? ""),
        });
      } else {
        const data = await testsApi({ hasSchedule: mode === "view" });
        const items = Array.isArray(data?.items) ? data.items : [];
        setTests(items);
        setStudentTicketInfo(null);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load tests.");
    } finally {
      setLoading(false);
    }
  };

  const getTestDate = (item: TestItem) => {
    const value = String(item.date || item.testDate || "").trim();
    if (!value) return "";
    return value.slice(0, 10);
  };

  const parseDate = (value: string) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const subjectName = (value: TestItem["subject"]) => {
    if (!value) return "Subject";
    if (typeof value === "string") return value;
    return value.name || value.code || "Subject";
  };

  const isObjectIdLike = (value: string) => /^[a-fA-F0-9]{24}$/.test(value.trim());

  const displayGradeSection = (item: TestItem) => {
    const rawGrade = String(item.grade || "").trim();
    const rawSection = String(item.section || "").trim();
    const grade = !rawGrade || isObjectIdLike(rawGrade) ? "-" : rawGrade;
    const section = !rawSection || isObjectIdLike(rawSection) ? "-" : rawSection;
    return `${grade} - ${section}`;
  };

  const deriveTestType = (item: TestItem) => {
    if (String(item.type || "").trim()) return String(item.type);
    if (String(item.testLabel || "").trim()) return String(item.testLabel);
    const title = String(item.title || "");
    const parts = title.split(/\s[-–—]\s/).map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) return parts[1];
    return "Test";
  };

  const buildHallTicketHtml = (item: TestItem) => {
    const ticketId = `${studentTicketInfo?.grade ?? ""}${studentTicketInfo?.section ?? ""}${
      studentTicketInfo?.roll ?? ""
    }`
      .replace(/\s+/g, "")
      .trim();
    const dateText = getTestDate(item) || "TBD";
    const testType = deriveTestType(item);
    const testTime = String(item.startTime || "TBD");
    const duration =
      typeof item.durationMins === "number" && Number.isFinite(item.durationMins)
        ? `${item.durationMins} min`
        : "TBD";
    const rules = [
      "Be present 15 minutes early.",
      "Carry school ID card and hall ticket.",
      "No smart devices in exam hall.",
      "Use only blue/black ink; pencil for diagrams.",
    ];
    const rulesHtml = rules.map((rule) => `<li>${rule}</li>`).join("");

    return `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          * { box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 18px; color: #111827; }
          .ticket { border: 1px solid #d1d5db; border-radius: 12px; padding: 14px; }
          .title-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
          .title { margin: 0; font-size: 18px; }
          .sub { color: #4b5563; font-size: 11px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
          .box { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; }
          .row { margin-bottom: 6px; font-size: 12px; }
          .label { color: #6b7280; font-weight: 700; }
          .instructions { margin-top: 10px; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #e5e7eb; padding: 8px; font-size: 12px; text-align: left; }
          th { background: #f3f4f6; }
          .sign-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 10px; }
          .sign-box { border: 1px solid #e5e7eb; border-radius: 8px; padding: 8px; min-height: 64px; }
          .sign-label { color: #6b7280; font-size: 11px; margin-bottom: 20px; }
          .sign-line { border-top: 1px solid #e5e7eb; font-size: 11px; padding-top: 4px; }
        </style>
      </head>
      <body>
        <div class="ticket">
          <div class="title-row">
            <h1 class="title">Hall Ticket - ${String(item.title || "Test")}</h1>
            <div class="sub">Academic Year: <strong>${studentTicketInfo?.academicYear || "-"}</strong></div>
          </div>
          <div class="sub">${studentTicketInfo?.schoolName ?? "My School"}</div>
          <div class="grid">
            <div class="box">
              <div class="row"><span class="label">Student:</span> ${studentTicketInfo?.name ?? "Student"}</div>
              <div class="row"><span class="label">Grade:</span> ${studentTicketInfo?.grade ?? "-"}</div>
              <div class="row"><span class="label">Section:</span> ${studentTicketInfo?.section ?? "-"}</div>
              <div class="row"><span class="label">Roll:</span> ${studentTicketInfo?.roll || "-"}</div>
              <div class="row"><span class="label">Admission No:</span> ${studentTicketInfo?.admissionNo || "-"}</div>
              <div class="row"><span class="label">Hall Ticket ID:</span> ${ticketId || "-"}</div>
            </div>
            <div class="box">
              <div class="label">Instructions</div>
              <ul>
                ${rulesHtml}
              </ul>
            </div>
          </div>
          <div class="instructions"></div>
          <table>
            <thead>
              <tr>
                <th>Test</th>
                <th>Type</th>
                <th>Date</th>
                <th>Time</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${String(item.title || "Test")}</td>
                <td>${String(testType)}</td>
                <td>${dateText}</td>
                <td>${testTime}</td>
                <td>${duration}</td>
              </tr>
            </tbody>
          </table>
          <div class="sign-grid">
            <div class="sign-box">
              <div class="sign-label">Class Teacher</div>
              <div class="sign-line">Signature</div>
            </div>
            <div class="sign-box">
              <div class="sign-label">Exam Controller</div>
              <div class="sign-line">Signature</div>
            </div>
            <div class="sign-box">
              <div class="sign-label">Principal</div>
              <div class="sign-line">Signature</div>
            </div>
          </div>
        </div>
      </body>
    </html>`;
  };

  const saveHallTicketPdf = async (sourceUri: string, fileName: string) => {
    const fallbackDir = `${FileSystem.documentDirectory}hall-tickets`;
    await FileSystem.makeDirectoryAsync(fallbackDir, { intermediates: true });
    const fallbackUri = `${fallbackDir}/${fileName}`;
    await FileSystem.copyAsync({ from: sourceUri, to: fallbackUri });

    if (Platform.OS !== "android" || !FileSystem.StorageAccessFramework) {
      return { uri: fallbackUri, external: false };
    }

    const saf = FileSystem.StorageAccessFramework;
    let directoryUri = await AsyncStorage.getItem(HALL_TICKET_DIR_URI_KEY);
    if (!directoryUri) {
      const permission = await saf.requestDirectoryPermissionsAsync();
      if (!permission.granted || !permission.directoryUri) {
        return { uri: fallbackUri, external: false };
      }
      const nextDirectoryUri = permission.directoryUri;
      directoryUri = nextDirectoryUri;
      await AsyncStorage.setItem(HALL_TICKET_DIR_URI_KEY, nextDirectoryUri);
    }

    try {
      const base64 = await FileSystem.readAsStringAsync(sourceUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const externalUri = await saf.createFileAsync(directoryUri, fileName, "application/pdf");
      await FileSystem.writeAsStringAsync(externalUri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return { uri: externalUri, external: true };
    } catch {
      return { uri: fallbackUri, external: false };
    }
  };

  const downloadHallTicket = async (item: TestItem) => {
    if (!item.hallTicketEnabled) return;
    try {
      setError(null);
      const html = buildHallTicketHtml(item);
      const file = await Print.printToFileAsync({ html, base64: false });
      const testDate = getTestDate(item) || "date";
      const safeTitle = String(item.title || "hall-ticket")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const fileName = `${safeTitle || "hall-ticket"}-${testDate}.pdf`;
      const saved = await saveHallTicketPdf(file.uri, fileName);

      Alert.alert(
        "Hall Ticket Downloaded",
        saved.external
          ? `Saved to selected device folder as ${fileName}.`
          : `Saved in app storage as ${fileName}.`
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to generate hall ticket.");
    }
  };

  const filteredTests = useMemo(() => {
    return tests.slice().sort((a, b) => {
      const da = parseDate(getTestDate(a))?.getTime() ?? 0;
      const db = parseDate(getTestDate(b))?.getTime() ?? 0;
      return da - db;
    });
  }, [tests]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setType("Unit Test");
    setDate(new Date().toISOString().slice(0, 10));
    setDescription("");
    setMaxMarks("100");
    setPassMarks("35");
  };

  const submit = async () => {
    if (!canManage) return;
    if (!selectedClassId || !selectedSection || !subjectId || !title.trim()) {
      setError("Grade, section, subject and title are required.");
      return;
    }
    try {
      setSaving(true);
      setError(null);
      if (editingId) {
        await updateTestApi(editingId, {
          title: title.trim(),
          date,
          description: description.trim(),
          maxMarks: Number(maxMarks),
          passMarks: Number(passMarks),
        });
      } else {
        await createTestApi({
          class: selectedClassId,
          grade: selectedGrade,
          section: selectedSection,
          subject: subjectId,
          title: title.trim(),
          type,
          date,
          description: description.trim(),
          maxMarks: Number(maxMarks),
          passMarks: Number(passMarks),
        });
      }
      resetForm();
      await loadList();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save test.");
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (item: TestItem) => {
    setEditingId(item._id);
    setTitle(item.title ?? "");
    setType(item.type ?? "Unit Test");
    setDate(item.date ? String(item.date).slice(0, 10) : new Date().toISOString().slice(0, 10));
    setDescription("");
    const match = gradeOptions.find((g) => g.grade === item.grade && g.section === item.section);
    if (match) {
      setSelectedClassId(match.classId);
      setSelectedSection(match.section);
    }
  };

  const onDelete = async (id: string) => {
    if (!canManage) return;
    try {
      setSaving(true);
      setError(null);
      await deleteTestApi(id);
      await loadList();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to delete test.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title={layoutTitle} subtitle={layoutSubtitle} scroll={false} showBack={showBack}>
      <FlatList
        data={filteredTests}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void loadList()} />}
        ListHeaderComponent={
          mode === "manage" && canManage ? (
            <AppCard style={{ marginBottom: 10 }}>
              <AppText bold style={{ marginBottom: 8 }}>
                {editingId ? "Edit Test" : "Create Test"}
              </AppText>
              <View style={{ marginTop: 8, gap: 8 }}>
                <AppSelect
                  label="Grade"
                  value={selectedClassId}
                  options={classOptions}
                  placeholder="Select grade"
                  onChange={(nextClassId) => {
                    setSelectedClassId(nextClassId);
                    const rows = gradeOptions.filter((g) => g.classId === nextClassId);
                    setSelectedSection(rows[0]?.section ?? "");
                  }}
                />
                <AppSelect
                  label="Section"
                  value={selectedSection}
                  options={sectionOptions}
                  placeholder="Select section"
                  onChange={setSelectedSection}
                  disabled={!selectedClassId}
                />
                <AppSelect
                  label="Subject"
                  value={subjectId}
                  options={subjectOptions.map((s) => ({ label: s.name, value: s._id }))}
                  placeholder="Select subject"
                  onChange={setSubjectId}
                />
                <AppText bold style={styles.fieldLabel}>
                  Test Title
                </AppText>
                <AppInput placeholder="Test title" value={title} onChangeText={setTitle} />
                <AppText bold style={styles.fieldLabel}>
                  Test Type
                </AppText>
                <AppInput placeholder="Type (e.g. Unit Test)" value={type} onChangeText={setType} />
                <AppText bold style={styles.fieldLabel}>
                  Test Date
                </AppText>
                <AppInput placeholder="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
                <AppText bold style={styles.fieldLabel}>
                  Description
                </AppText>
                <AppInput
                  placeholder="Description (optional)"
                  value={description}
                  onChangeText={setDescription}
                />
                <AppText bold style={styles.fieldLabel}>
                  Max Marks
                </AppText>
                <AppInput placeholder="Max Marks" value={maxMarks} onChangeText={setMaxMarks} />
                <AppText bold style={styles.fieldLabel}>
                  Pass Marks
                </AppText>
                <AppInput placeholder="Pass Marks" value={passMarks} onChangeText={setPassMarks} />
              </View>
              <View style={styles.actionRow}>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title={editingId ? "Update" : "Create"}
                    loading={saving}
                    onPress={() => void submit()}
                  />
                </View>
                {editingId ? (
                  <View style={{ flex: 1 }}>
                    <AppButton title="Cancel Edit" onPress={resetForm} />
                  </View>
                ) : null}
              </View>
            </AppCard>
          ) : null
        }
        renderItem={({ item }) => (
          <AppCard style={{ marginBottom: 10 }}>
            <AppText bold>{item.title}</AppText>
            <AppText muted>
              {displayGradeSection(item)} 
            </AppText>
            <AppText muted>
              Date: {getTestDate(item) || "No date"}
              {item.startTime ? ` | ${item.startTime}` : ""}
            </AppText>
            <AppText muted>
              {/* Type: {deriveTestType(item)} */}
              {item.term ? ` | Term: ${item.term}` : ""}
              Duration: {typeof item.durationMins === "number" ? ` ${item.durationMins} min` : ""}
            </AppText>
            <AppText muted>
              {item.hallTicketEnabled ? "Hall Ticket: On" : "Hall Ticket: Off"}
              {item.visibility ? ` | ${item.visibility}` : ""}
            </AppText>
            {mode === "view" && role === "student" && item.hallTicketEnabled ? (
              <View style={styles.hallTicketWrap}>
                <AppText bold style={styles.hallTicketTitle}>
                  Hall Ticket - {item.title}
                </AppText>
                <AppText muted style={styles.hallTicketMeta}>
                  Academic Year: {studentTicketInfo?.academicYear || "-"}
                </AppText>
                <View style={styles.hallTicketInfoBox}>
                  <AppText muted>Student: {studentTicketInfo?.name || "Student"}</AppText>
                  <AppText muted>
                    Grade {studentTicketInfo?.grade || "-"} - {studentTicketInfo?.section || "-"}
                  </AppText>
                  <AppText muted>Roll: {studentTicketInfo?.roll || "-"}</AppText>
                  <AppText muted>Hall Ticket ID: {`${studentTicketInfo?.grade ?? ""}${studentTicketInfo?.section ?? ""}${studentTicketInfo?.roll ?? ""}`.replace(/\s+/g, "") || "-"}</AppText>
                </View>
                <View style={styles.hallTicketScheduleHeader}>
                  <AppText bold>Date</AppText>
                  <AppText bold>Type</AppText>
                  <AppText bold>Duration</AppText>
                </View>
                <View style={styles.hallTicketScheduleRow}>
                  <AppText muted>{getTestDate(item) || "TBD"}</AppText>
                  <AppText muted>{deriveTestType(item)}</AppText>
                  <AppText muted>
                    {typeof item.durationMins === "number" ? `${item.durationMins} min` : "TBD"}
                  </AppText>
                </View>
                <View style={styles.actionRow}>
                  <View style={{ flex: 1 }}>
                    <AppButton title="Download PDF" onPress={() => void downloadHallTicket(item)} />
                  </View>
                </View>
              </View>
            ) : null}
            {canManage && mode === "manage" ? (
              <View style={styles.actionRow}>
                <View style={{ flex: 1 }}>
                  <AppButton title="Edit" onPress={() => onEdit(item)} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppButton title="Delete" loading={saving} onPress={() => void onDelete(item._id)} />
                </View>
              </View>
            ) : null}
          </AppCard>
        )}
        ListEmptyComponent={<EmptyState title="No Tests" hint="No tests are scheduled yet." />}
        ListFooterComponent={
          error ? <AppText style={{ color: theme.colors.danger }}>{error}</AppText> : null
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  fieldLabel: {
    marginTop: 2,
    marginBottom: 2,
  },
  actionRow: {
    marginTop: 8,
    flexDirection: "row",
    gap: 8,
  },
  hallTicketWrap: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    padding: 10,
    gap: 6,
  },
  hallTicketTitle: {
    fontSize: 15,
  },
  hallTicketMeta: {
    fontSize: 12,
  },
  hallTicketInfoBox: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    padding: 8,
    gap: 2,
  },
  hallTicketScheduleHeader: {
    marginTop: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F3F4F6",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  hallTicketScheduleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
});

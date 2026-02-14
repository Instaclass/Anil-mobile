import { useEffect, useMemo, useState } from "react";
import { FlatList, Linking, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { AppLayout } from "@/layouts/AppLayout";
import {
  createHomeworkApi,
  deleteHomeworkApi,
  homeworkApi,
  homeworkMetaApi,
  uploadFileApi,
  updateHomeworkApi,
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

type HomeworkItem = {
  id: string;
  title: string;
  due: string;
  grade: string;
  section: string;
  subject?: { _id?: string; name?: string; code?: string };
  attachments?: Array<{ label?: string; url?: string; kind?: "file" | "link" }>;
  status: "draft" | "published" | "archived";
  enableSubmit?: boolean;
};

type HomeworkMeta = {
  classes: Array<{ classId: string; grade: string; sections: string[] }>;
  subjects: Array<{ _id: string; name: string; code?: string }>;
};

type HomeworkScreenProps = {
  mode?: "manage" | "view";
  layoutTitle?: string;
  layoutSubtitle?: string;
  showBack?: boolean;
};

export function HomeworkScreen({
  mode = "manage",
  layoutTitle = "Homework",
  layoutSubtitle = "Assignments and due dates",
  showBack = false,
}: HomeworkScreenProps) {
  const { theme } = useTheme();
  const role = useAppSelector((state) => state.auth.user?.role);
  const canManageRole = role === "teacher" || role === "schoolAdmin" || role === "superAdmin";
  const canManage = canManageRole && mode === "manage";
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [meta, setMeta] = useState<HomeworkMeta>({ classes: [], subjects: [] });
  const [items, setItems] = useState<HomeworkItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<"draft" | "published" | "archived">("draft");
  const [attachments, setAttachments] = useState<
    Array<{ label: string; url: string; kind: "file" | "link" }>
  >([]);

  const selectedClass = useMemo(
    () => meta.classes.find((c) => c.classId === classId) ?? null,
    [meta.classes, classId]
  );

  useEffect(() => {
    void loadMeta();
    void loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let off: (() => void) | undefined;
    void onModuleChanged((evt) => {
      if (evt?.module !== "homework") return;
      const scope = evt.scope || {};
      const selectedGrade = meta.classes.find((c) => c.classId === classId)?.grade ?? "";
      if (scope.grade && selectedGrade && String(scope.grade) !== String(selectedGrade)) return;
      if (scope.section && section && String(scope.section).toLowerCase() !== String(section).toLowerCase()) return;
      void loadList();
    }).then((cleanup) => {
      off = cleanup;
    });
    return () => {
      if (off) off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId, section, meta.classes]);

  const loadMeta = async () => {
    try {
      setLoading(true);
      const data = await homeworkMetaApi();
      const classes = Array.isArray(data?.classes) ? data.classes : [];
      const subjects = Array.isArray(data?.subjects) ? data.subjects : [];
      setMeta({ classes, subjects });
      if (!classId && classes.length) {
        setClassId(classes[0].classId);
        setSection(classes[0].sections?.[0] ?? "");
      }
      if (!subjectId && subjects.length) {
        setSubjectId(subjects[0]._id);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load homework meta.");
    } finally {
      setLoading(false);
    }
  };

  const loadList = async () => {
    try {
      setLoading(true);
      const data = await homeworkApi();
      const list = Array.isArray(data?.items) ? data.items : [];
      setItems(
        list.map((item: any) => ({
          id: String(item.id),
          title: String(item.title ?? "Homework"),
          due: String(item.due ?? ""),
          grade: String(item.grade ?? ""),
          section: String(item.section ?? ""),
          subject: item.subject ?? undefined,
          attachments: Array.isArray(item.attachments) ? item.attachments : [],
          status: (item.status ?? "draft") as HomeworkItem["status"],
          enableSubmit: Boolean(item.enableSubmit),
        }))
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load homework.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setDueDate(new Date().toISOString().slice(0, 10));
    setAttachments([]);
    setStatus("draft");
  };

  const getMimeType = (name: string, fallback = "application/octet-stream") => {
    const ext = name.split(".").pop()?.toLowerCase();
    if (!ext) return fallback;
    const map: Record<string, string> = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      gif: "image/gif",
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      xls: "application/vnd.ms-excel",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ppt: "application/vnd.ms-powerpoint",
      pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      txt: "text/plain",
      csv: "text/csv",
    };
    return map[ext] ?? fallback;
  };

  const uploadPickedFile = async (asset: {
    uri: string;
    name?: string;
    fileName?: string;
    mimeType?: string;
  }) => {
    const nextName = asset.fileName || asset.name || `file-${Date.now()}`;
    const uploaded = await uploadFileApi(
      {
        uri: asset.uri,
        name: nextName,
        type: asset.mimeType || getMimeType(nextName),
      },
      "homework"
    );
    if (!uploaded.url) {
      throw new Error("Upload failed. Missing file URL.");
    }
    setAttachments((prev) => [
      ...prev,
      { label: uploaded.filename || nextName, url: uploaded.url, kind: "file" },
    ]);
  };

  const pickImageAndUpload = async () => {
    try {
      setSaving(true);
      setError(null);
      const ImagePicker = require("expo-image-picker");
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError("Photo permission is required to upload images.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        quality: 0.9,
      });
      if (result.canceled) return;
      for (const asset of result.assets) {
        await uploadPickedFile({
          uri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        });
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to pick image.");
    } finally {
      setSaving(false);
    }
  };

  const pickDocumentAndUpload = async () => {
    try {
      setSaving(true);
      setError(null);
      const DocumentPicker = require("expo-document-picker");
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      for (const asset of result.assets) {
        await uploadPickedFile({
          uri: asset.uri,
          name: asset.name,
          mimeType: asset.mimeType ?? undefined,
        });
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to pick file.");
    } finally {
      setSaving(false);
    }
  };

  const submitHomework = async () => {
    if (!canManage) return;
    const selectedSubject = meta.subjects.find((s) => s._id === subjectId);
    if (!classId || !section || !selectedSubject || !title.trim() || !dueDate.trim()) {
      setError("Class, section, subject, title and due date are required.");
      return;
    }
    try {
      setSaving(true);
      setError(null);
      const selectedGrade =
        meta.classes.find((c) => c.classId === classId)?.grade ?? "";
      if (editingId) {
        await updateHomeworkApi(editingId, {
          title: title.trim(),
          description: description.trim(),
          dueDate,
          attachments,
          status,
        });
      } else {
        await createHomeworkApi({
          classId,
          grade: selectedGrade,
          section,
          subject: {
            _id: selectedSubject._id,
            name: selectedSubject.name,
            code: selectedSubject.code ?? "",
          },
          title: title.trim(),
          description: description.trim(),
          dueDate,
          attachments,
          status,
        });
      }
      resetForm();
      await loadList();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save homework.");
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (item: HomeworkItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDueDate(item.due || new Date().toISOString().slice(0, 10));
    setDescription("");
    setAttachments(
      (item.attachments ?? [])
        .filter((a): a is { label?: string; url: string; kind?: "file" | "link" } => !!a.url)
        .map((a) => ({
          label: a.label || "Attachment",
          url: a.url,
          kind: a.kind === "link" ? "link" : "file",
        }))
    );
    setStatus(item.status);
    const classMatch = meta.classes.find((c) => c.grade === item.grade);
    if (classMatch) {
      setClassId(classMatch.classId);
    }
    setSection(item.section);
    const subjectMatch = meta.subjects.find((s) => s.name === item.subject?.name);
    if (subjectMatch) {
      setSubjectId(subjectMatch._id);
    }
  };

  const onDelete = async (id: string) => {
    if (!canManage) return;
    try {
      setSaving(true);
      setError(null);
      await deleteHomeworkApi(id);
      await loadList();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to delete homework.");
    } finally {
      setSaving(false);
    }
  };

  const openAttachment = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        setError("Cannot open this attachment URL.");
        return;
      }
      await Linking.openURL(url);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to open attachment.");
    }
  };

  return (
    <AppLayout title={layoutTitle} subtitle={layoutSubtitle} scroll={false} showBack={showBack}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => void loadList()}
          />
        }
        ListHeaderComponent={
          canManage ? (
            <AppCard style={{ marginBottom: 10 }}>
              <AppText bold style={{ marginBottom: 8 }}>
                {editingId ? "Edit Homework" : "Create Homework"}
              </AppText>
              <View style={styles.formStack}>
                <AppSelect
                  label="Grade"
                  value={classId}
                  options={meta.classes.map((c) => ({
                    label: `Grade ${c.grade}`,
                    value: c.classId,
                  }))}
                  placeholder="Select grade"
                  onChange={(value) => {
                    setClassId(value);
                    const cls = meta.classes.find((c) => c.classId === value);
                    setSection(cls?.sections?.[0] ?? "");
                  }}
                />
                <AppSelect
                  label="Section"
                  value={section}
                  options={(selectedClass?.sections ?? []).map((sec) => ({
                    label: sec,
                    value: sec,
                  }))}
                  placeholder="Select section"
                  onChange={setSection}
                  disabled={!classId}
                />
                <AppSelect
                  label="Subject"
                  value={subjectId}
                  options={meta.subjects.map((s) => ({ label: s.name, value: s._id }))}
                  placeholder="Select subject"
                  onChange={setSubjectId}
                />
                <AppText bold style={styles.fieldLabel}>
                  Title
                </AppText>
                <AppInput placeholder="Enter homework title" value={title} onChangeText={setTitle} />
                <AppText bold style={styles.fieldLabel}>
                  Description
                </AppText>
                <AppInput
                  placeholder="Enter homework description"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={6}
                  style={styles.descriptionInput}
                />
                <AppText bold style={styles.fieldLabel}>
                  Due Date
                </AppText>
                <AppInput
                  placeholder="Due Date (YYYY-MM-DD)"
                  value={dueDate}
                  onChangeText={setDueDate}
                />
                <AppText bold style={styles.fieldLabel}>
                  Attachments
                </AppText>
                <View style={styles.actionRow}>
                  <View style={{ flex: 1 }}>
                    <AppButton
                      title="Upload Image"
                      onPress={() => void pickImageAndUpload()}
                      loading={saving}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppButton
                      title="Upload File"
                      onPress={() => void pickDocumentAndUpload()}
                      loading={saving}
                    />
                  </View>
                </View>
                {attachments.length ? (
                  <View style={styles.attachmentList}>
                    {attachments.map((att, index) => (
                      <View
                        key={`${att.url}-${index}`}
                        style={[
                          styles.attachmentItem,
                          { borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
                        ]}
                      >
                        <AppText numberOfLines={1} style={{ flex: 1 }}>
                          {att.label}
                        </AppText>
                        <Pressable
                          onPress={() =>
                            setAttachments((prev) => prev.filter((_, idx) => idx !== index))
                          }
                        >
                          <AppText style={{ color: theme.colors.danger }}>Remove</AppText>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : (
                  <AppText muted>No files added</AppText>
                )}
              </View>
              <AppText bold style={[styles.fieldLabel, { marginTop: 10 }]}>
                Status
              </AppText>
              <View style={styles.chipWrap}>
                {(["draft", "published", "archived"] as const).map((nextStatus) => (
                  <Pressable
                    key={nextStatus}
                    onPress={() => setStatus(nextStatus)}
                    style={[
                      styles.chip,
                      {
                        borderColor: theme.colors.border,
                        backgroundColor:
                          status === nextStatus ? theme.colors.primary : theme.colors.surface,
                      },
                    ]}
                  >
                    <AppText
                      style={{ color: status === nextStatus ? "#FFF" : theme.colors.text }}
                    >
                      {nextStatus}
                    </AppText>
                  </Pressable>
                ))}
              </View>
              <View style={styles.actionRow}>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title={editingId ? "Update" : "Create"}
                    loading={saving}
                    onPress={() => void submitHomework()}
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
              {item.grade} - {item.section} | {item.subject?.name ?? "Subject"}
            </AppText>
            <AppText muted>Due: {item.due}</AppText>
            <AppText muted>Status: {item.status}</AppText>
            {item.attachments?.length ? (
              <View style={{ marginTop: 8 }}>
                <AppText bold style={{ marginBottom: 6 }}>
                  Attachments
                </AppText>
                <View style={styles.attachmentList}>
                  {item.attachments.map((att, index) => (
                    <Pressable
                      key={`${item.id}-${att.url}-${index}`}
                      onPress={() => void openAttachment(String(att.url || ""))}
                      style={[
                        styles.attachmentItem,
                        { borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
                      ]}
                    >
                      <AppText numberOfLines={1} style={{ flex: 1 }}>
                        {att.label || `Attachment ${index + 1}`}
                      </AppText>
                      <AppText style={{ color: theme.colors.primary }}>View</AppText>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
            {canManage ? (
              <View style={styles.actionRow}>
                <View style={{ flex: 1 }}>
                  <AppButton title="Edit" onPress={() => onEdit(item)} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppButton
                    title="Delete"
                    loading={saving}
                    onPress={() => void onDelete(item.id)}
                  />
                </View>
              </View>
            ) : null}
          </AppCard>
        )}
        ListEmptyComponent={
          <EmptyState title="No Homework" hint="Published tasks will show here." />
        }
        ListFooterComponent={
          error ? <AppText style={{ color: theme.colors.danger }}>{error}</AppText> : null
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  formStack: {
    gap: 8,
  },
  fieldLabel: {
    marginTop: 4,
    marginBottom: 2,
  },
  descriptionInput: {
    minHeight: 132,
    textAlignVertical: "top",
    paddingTop: 10,
  },
  attachmentList: {
    gap: 6,
  },
  attachmentItem: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  actionRow: {
    marginTop: 8,
    flexDirection: "row",
    gap: 8,
  },
});

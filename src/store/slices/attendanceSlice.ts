import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { attendanceApi } from "@/services/api/endpoints";
import { toMessage } from "@/utils/error";

type AttendanceItem = {
  id: string;
  label: string;
  status: string;
};

type AttendanceState = {
  items: AttendanceItem[];
  isLoading: boolean;
  error: string | null;
};

const initialState: AttendanceState = {
  items: [],
  isLoading: false,
  error: null,
};

export const fetchAttendance = createAsyncThunk(
  "attendance/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const payload = await attendanceApi();
      const rows = Array.isArray(payload?.classes) ? payload.classes : [];
      return rows.map((item: any, index: number) => ({
        id: String(item.classId ?? index),
        label: `Grade ${item.grade ?? "-"}`,
        status: `${Array.isArray(item.sections) ? item.sections.length : 0} sections`,
      })) as AttendanceItem[];
    } catch (error) {
      return rejectWithValue(toMessage(error));
    }
  }
);

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendance.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? "Failed to load attendance.";
      });
  },
});

export default attendanceSlice.reducer;

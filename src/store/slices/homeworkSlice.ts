import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { homeworkApi } from "@/services/api/endpoints";
import { toMessage } from "@/utils/error";

type HomeworkItem = {
  id: string;
  title: string;
  dueDate: string;
};

type HomeworkState = {
  items: HomeworkItem[];
  isLoading: boolean;
  error: string | null;
};

const initialState: HomeworkState = {
  items: [],
  isLoading: false,
  error: null,
};

export const fetchHomework = createAsyncThunk(
  "homework/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const payload = await homeworkApi();
      const list = Array.isArray(payload) ? payload : payload.homework ?? [];
      return list.map((item: any, index: number) => ({
        id: String(item._id ?? index),
        title: String(item.title ?? item.subjectName ?? "Homework"),
        dueDate: String(item.dueDate ?? "No due date"),
      })) as HomeworkItem[];
    } catch (error) {
      return rejectWithValue(toMessage(error));
    }
  }
);

const homeworkSlice = createSlice({
  name: "homework",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomework.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchHomework.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchHomework.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? "Failed to load homework.";
      });
  },
});

export default homeworkSlice.reducer;

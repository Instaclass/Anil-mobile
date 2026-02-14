import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { testsApi } from "@/services/api/endpoints";
import { toMessage } from "@/utils/error";

type TestItem = {
  id: string;
  name: string;
  date: string;
};

type TestsState = {
  items: TestItem[];
  isLoading: boolean;
  error: string | null;
};

const initialState: TestsState = {
  items: [],
  isLoading: false,
  error: null,
};

export const fetchTests = createAsyncThunk(
  "tests/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const payload = await testsApi();
      const list = Array.isArray(payload) ? payload : payload.tests ?? [];
      return list.map((item: any, index: number) => ({
        id: String(item._id ?? index),
        name: String(item.name ?? item.title ?? "Test"),
        date: String(item.date ?? item.createdAt ?? "TBD"),
      })) as TestItem[];
    } catch (error) {
      return rejectWithValue(toMessage(error));
    }
  }
);

const testsSlice = createSlice({
  name: "tests",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTests.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchTests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchTests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? "Failed to load tests.";
      });
  },
});

export default testsSlice.reducer;

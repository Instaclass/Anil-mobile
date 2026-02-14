import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { notificationsApi } from "@/services/api/endpoints";
import { toMessage } from "@/utils/error";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
};

type NotificationsState = {
  items: NotificationItem[];
  isLoading: boolean;
  error: string | null;
};

const initialState: NotificationsState = {
  items: [],
  isLoading: false,
  error: null,
};

export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const payload = await notificationsApi();
      const list = Array.isArray(payload) ? payload : payload.notifications ?? [];
      return list.map((item: any, index: number) => ({
        id: String(item._id ?? index),
        title: String(item.title ?? item.type ?? "Notification"),
        body: String(item.message ?? item.body ?? ""),
      })) as NotificationItem[];
    } catch (error) {
      return rejectWithValue(toMessage(error));
    }
  }
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? "Failed to load notifications.";
      });
  },
});

export default notificationsSlice.reducer;

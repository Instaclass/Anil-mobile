import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { loginApi, meApi } from "@/services/api/endpoints";
import {
  clearAccessToken,
  getAccessToken,
  saveAccessToken,
} from "@/services/storage/secureStorage";
import { toMessage } from "@/utils/error";

export type AuthUser = {
  id: string;
  role: string;
  tenant?: string;
  moduleOverrides?: Record<string, boolean>;
};

type AuthState = {
  accessToken: string | null;
  user: AuthUser | null;
  isHydrating: boolean;
  isLoading: boolean;
  error: string | null;
};

const initialState: AuthState = {
  accessToken: null,
  user: null,
  isHydrating: true,
  isLoading: false,
  error: null,
};

function normalizeUser(userRaw: Record<string, unknown>): AuthUser {
  const tenantRaw =
    typeof userRaw.tenant === "object" && userRaw.tenant !== null
      ? (userRaw.tenant as { _id?: string; id?: string })
      : null;
  return {
    id: String(userRaw.id ?? userRaw._id ?? userRaw.sub ?? ""),
    role: String(userRaw.role ?? "user"),
    tenant:
      typeof userRaw.tenant === "string"
        ? userRaw.tenant
        : tenantRaw?._id ?? tenantRaw?.id,
    moduleOverrides:
      userRaw.moduleOverrides && typeof userRaw.moduleOverrides === "object"
        ? (userRaw.moduleOverrides as Record<string, boolean>)
        : undefined,
  };
}

export const bootstrapAuth = createAsyncThunk(
  "auth/bootstrap",
  async (_, { rejectWithValue }) => {
    try {
      const token = await getAccessToken();
      if (!token) return { token: null, user: null };
      const userRaw = await meApi();
      return {
        token,
        user: normalizeUser(userRaw),
      };
    } catch (error) {
      await clearAccessToken();
      return rejectWithValue(toMessage(error));
    }
  }
);

export const login = createAsyncThunk(
  "auth/login",
  async (
    payload: {
      email?: string;
      admissionNumber?: string;
      password: string;
      role: "teacher" | "schoolAdmin" | "superAdmin" | "student";
    },
    { rejectWithValue }
  ) => {
    try {
      const loginData = await loginApi(payload);
      await saveAccessToken(loginData.accessToken);
      const userRaw = loginData.user ?? (await meApi());
      return {
        token: loginData.accessToken,
        user: normalizeUser(userRaw),
      };
    } catch (error) {
      return rejectWithValue(toMessage(error));
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.accessToken = null;
      state.user = null;
      state.error = null;
      void clearAccessToken();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        state.isHydrating = true;
      })
      .addCase(
        bootstrapAuth.fulfilled,
        (
          state,
          action: PayloadAction<{ token: string | null; user: AuthUser | null }>
        ) => {
          state.isHydrating = false;
          state.accessToken = action.payload.token;
          state.user = action.payload.user;
        }
      )
      .addCase(bootstrapAuth.rejected, (state) => {
        state.isHydrating = false;
        state.accessToken = null;
        state.user = null;
      })
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.accessToken = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? "Unable to login.";
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

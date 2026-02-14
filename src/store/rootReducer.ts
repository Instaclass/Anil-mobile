import { combineReducers } from "@reduxjs/toolkit";
import auth from "@/store/slices/authSlice";
import theme from "@/store/slices/themeSlice";
import dashboard from "@/store/slices/dashboardSlice";
import notifications from "@/store/slices/notificationsSlice";
import attendance from "@/store/slices/attendanceSlice";
import homework from "@/store/slices/homeworkSlice";
import tests from "@/store/slices/testsSlice";

export const rootReducer = combineReducers({
  auth,
  theme,
  dashboard,
  notifications,
  attendance,
  homework,
  tests,
});

export type RootState = ReturnType<typeof rootReducer>;

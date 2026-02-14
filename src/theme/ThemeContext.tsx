import {
  createContext,
  PropsWithChildren,
  useContext,
  useMemo,
} from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setThemeMode, ThemeMode } from "@/store/slices/themeSlice";
import { AppTheme, darkTheme, lightTheme } from "@/theme/theme";

type ThemeContextValue = {
  theme: AppTheme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: PropsWithChildren) {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((state) => state.theme.mode);

  const isDark = mode === "dark";
  const theme = isDark ? darkTheme : lightTheme;

  const value = useMemo(
    () => ({
      theme,
      mode,
      setMode: (nextMode: ThemeMode) => dispatch(setThemeMode(nextMode)),
    }),
    [dispatch, mode, theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return context;
}

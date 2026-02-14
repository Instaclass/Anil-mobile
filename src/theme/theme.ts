import { radii, spacing, typography } from "@/theme/tokens";

export type AppTheme = {
  isDark: boolean;
  colors: {
    background: string;
    surface: string;
    primary: string;
    text: string;
    textMuted: string;
    border: string;
    success: string;
    danger: string;
  };
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
};

export const lightTheme: AppTheme = {
  isDark: false,
  colors: {
    background: "#F7F9FF",
    surface: "#FFFFFF",
    primary: "#0F3DDE",
    text: "#111827",
    textMuted: "#6B7280",
    border: "#E5E7EB",
    success: "#047857",
    danger: "#B91C1C",
  },
  spacing,
  radii,
  typography,
};

export const darkTheme: AppTheme = {
  isDark: true,
  colors: {
    background: "#0A1020",
    surface: "#141D34",
    primary: "#4D7CFE",
    text: "#E5E7EB",
    textMuted: "#9CA3AF",
    border: "#24314E",
    success: "#10B981",
    danger: "#F87171",
  },
  spacing,
  radii,
  typography,
};

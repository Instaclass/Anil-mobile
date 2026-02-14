const fallbackBaseUrl = "http://localhost:5000";
const envBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

export const env = {
  apiBaseUrl: envBaseUrl || fallbackBaseUrl,
};

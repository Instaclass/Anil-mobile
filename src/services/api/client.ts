import axios, { AxiosError, AxiosInstance } from "axios";
import { env } from "@/config/env";
import { clearAccessToken, getAccessToken } from "@/services/storage/secureStorage";

export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401) {
      void clearAccessToken();
    }
    return Promise.reject(error);
  }
);

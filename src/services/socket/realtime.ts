import { io, Socket } from "socket.io-client";
import { env } from "@/config/env";
import { getAccessToken } from "@/services/storage/secureStorage";

export type ModuleChangedEvent = {
  module?: string;
  action?: string;
  id?: string | null;
  tenantId?: string | null;
  scope?: {
    classId?: string;
    grade?: string;
    section?: string;
    date?: string;
    dueDate?: string;
    grades?: string[];
    sections?: string[];
  };
  updatedAt?: string;
  [key: string]: unknown;
};

let socket: Socket | null = null;

function getSocketBaseUrl() {
  return env.apiBaseUrl.replace(/\/$/, "");
}

export async function connectRealtime() {
  const token = await getAccessToken();
  if (!token) return null;
  if (socket) {
    const authToken = String(socket.auth?.token || "");
    if (authToken === token) return socket;
    socket.disconnect();
    socket = null;
  }

  socket = io(getSocketBaseUrl(), {
    transports: ["websocket", "polling"],
    withCredentials: true,
    auth: { token },
  });
  return socket;
}

export function disconnectRealtime() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export async function onModuleChanged(
  listener: (payload: ModuleChangedEvent) => void
) {
  const sock = await connectRealtime();
  if (!sock) return () => {};
  sock.on("module:changed", listener);
  return () => sock.off("module:changed", listener);
}

export async function onNotification(
  listener: (payload: Record<string, unknown>) => void
) {
  const sock = await connectRealtime();
  if (!sock) return () => {};
  sock.on("notification", listener);
  return () => sock.off("notification", listener);
}


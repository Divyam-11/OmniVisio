import { supabase } from "./supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const TOKEN_CACHE_TTL_MS = 20_000;
let cachedToken: string | null = null;
let cachedTokenAt = 0;

export async function getAuthToken(): Promise<string | null> {
  const now = Date.now();
  if (cachedToken && now - cachedTokenAt < TOKEN_CACHE_TTL_MS) {
    return cachedToken;
  }

  // In some startup paths, session hydration lags behind page effects.
  for (let attempt = 0; attempt < 3; attempt++) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.access_token) {
      cachedToken = session.access_token;
      cachedTokenAt = Date.now();
      return session.access_token;
    }

    if (attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }

  cachedToken = null;
  cachedTokenAt = 0;
  return null;
}

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("No active auth session. Please sign in again.");
  }
  
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.error || errorData?.message || `API request failed with status: ${response.status}`);
  }

  return response.json();
}

export async function fetchRooms() {
  return apiFetch("/api/rooms");
}

export async function createRoom(roomId: string) {
  return apiFetch("/api/rooms", {
    method: "POST",
    body: JSON.stringify({ roomId }),
  });
}

export async function deleteRoom(roomId: string) {
  return apiFetch(`/api/rooms/${roomId}`, {
    method: "DELETE",
  });
}

export async function fetchLogs(roomId: string) {
  return apiFetch(`/api/logs/${roomId}`);
}

export async function fetchStudents() {
  return apiFetch("/api/students");
}

export async function fetchRoomMembers(roomId: string) {
  return apiFetch(`/api/rooms/${roomId}/members`);
}

export async function addRoomMember(roomId: string, userId: string) {
  return apiFetch(`/api/rooms/${roomId}/members`, {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  });
}

export async function removeRoomMember(roomId: string, userId: string) {
  return apiFetch(`/api/rooms/${roomId}/members/${userId}`, {
    method: "DELETE",
  });
}

export async function sendChatMessage(message: string) {
  return apiFetch("/api/chatbot", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

import type { ApiResponse, ApiError } from "@/types";

// ==============================================================
// FastAPI Backend — Typed Fetch Wrapper
// ==============================================================

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ---------------------------------------------------------------
// Core fetch helper
// ---------------------------------------------------------------

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}/api/v1${path}`;

  const token = typeof window !== "undefined" ? localStorage.getItem("cascade_token") : null;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "Authorization": `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message: `HTTP ${response.status}: ${response.statusText}`,
      },
    }));
    throw error;
  }

  return response.json();
}

// ---------------------------------------------------------------
// HTTP Method Helpers
// ---------------------------------------------------------------

export const api = {
  get: <T>(path: string) => apiFetch<T>(path, { method: "GET" }),

  post: <T>(path: string, body: unknown) =>
    apiFetch<T>(path, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  patch: <T>(path: string, body: unknown) =>
    apiFetch<T>(path, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  delete: <T>(path: string) => apiFetch<T>(path, { method: "DELETE" }),
};

// ---------------------------------------------------------------
// TODO: Add typed API call functions per route as we implement features
// Example:
//   export const getHazards = () => api.get<HazardEvent[]>("/hazards");
//   export const runScenario = (id: string) => api.post(`/scenarios/${id}/run`, {});
// ---------------------------------------------------------------

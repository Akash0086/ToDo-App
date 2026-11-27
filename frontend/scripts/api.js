import { API_BASE_URL } from "../services/config.js";

export default async function apiFetch(url, options = {}, isRetry = false) {
  const accessToken = localStorage.getItem("accessToken");

  const isJsonBody =
    options.body &&
    typeof options.body === "object" &&
    !(options.body instanceof FormData);

  const response = await fetch(url, {
    ...options,
    headers: {
      ...(isJsonBody ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
      Authorization: `Bearer ${accessToken}`,
    },
    body: isJsonBody ? JSON.stringify(options.body) : options.body,
    credentials: "include",
  });

  // If token expired / unauthorized and haven't retried yet -> try refresh once
  if ((response.status === 401 || response.status === 403) && !isRetry) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      // retry original request once
      return apiFetch(url, options, true);
    } else {
      logout();
      throw new Error("Session expired");
    }
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }
    return data;
  }

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response;
}

async function refreshAccessToken() {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    if (!res.ok) return false;

    const data = await res.json();
    localStorage.setItem("accessToken", data.accessToken);
    return true;

  } catch {
    return false;
  }
}

function logout() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("username");
  localStorage.removeItem("email");
  const isInsidePages = window.location.pathname.includes('/pages/');
  window.location.href = isInsidePages ? "login.html" : "pages/login.html";
}

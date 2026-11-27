import { auth } from '../config/firebase';

export const API_CONFIG = {
  baseURL: (import.meta.env?.VITE_API_BASE_URL || '').trim().replace(/\/+$/, ''),
};

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_CONFIG.baseURL}${endpoint}`;

  let token = null;
  if (auth?.currentUser) {
    token = await auth.currentUser.getIdToken();
  }

  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (err) {
    const target = API_CONFIG.baseURL || window.location.origin;
    const reason = err instanceof Error ? err.message : 'Network request failed';
    throw new Error(
      `Cannot connect to backend API at ${target} (${reason}). Verify the Express server is running, CORS allows this origin, and preview iframe cookies/session are active.`
    );
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errData = await response.json();
      message = errData.detail || errData.message || message;
    } catch {
      // Fallback to HTTP status message
    }
    throw new Error(message);
  }

  return response.json();
}

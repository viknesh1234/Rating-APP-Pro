// src/api.js
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Base request helper
 */
async function request(path, options = {}, token) {
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(data?.error || data?.message || `API error: ${res.status}`);
  }

  return data;
}

/**
 * POST request
 */
export async function apiPost(path, body, token) {
  return request(path, { method: 'POST', body: JSON.stringify(body) }, token);
}

/**
 * GET request
 */
export async function apiGet(path, token) {
  return request(path, { method: 'GET' }, token);
}

/**
 * PUT request
 */
export async function apiPut(path, body, token) {
  return request(path, { method: 'PUT', body: JSON.stringify(body) }, token);
}

/**
 * DELETE request
 */
export async function apiDelete(path, token) {
  return request(path, { method: 'DELETE' }, token);
}

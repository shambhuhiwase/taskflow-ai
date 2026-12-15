const BASE = import.meta.env.VITE_API_URL || '/api';

// Small fetch wrapper: adds the JWT, parses JSON, and throws readable errors.
export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:logout'));
    const err = new Error(data.message || 'Something went wrong');
    err.errors = data.errors;
    throw err;
  }
  return data;
}

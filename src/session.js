export const authBase = 'http://localhost:8011/api/auth';

export function apiFetch(url, options = {}) {
  const headers = new Headers(options.headers);
  const token = typeof window === 'undefined' ? process.env.TCS_SESSION_TOKEN : sessionStorage.getItem('tcs_session');
  if (token && new URL(url, authBase).origin === new URL(authBase).origin) {
    headers.set('Authorization', 'Bearer ' + token);
  }
  return fetch(url, { ...options, headers });
}

export async function auth(action, body) {
  const response = await apiFetch(authBase + '/' + action, body === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(typeof data.detail === 'string' ? data.detail : 'Check your details and try again.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export function destination(search) {
  const path = new URLSearchParams(search).get('next') || '/dashboard/integrations';
  return /^\/dashboard(?:\/|$)/.test(path) ? path : '/dashboard/integrations';
}

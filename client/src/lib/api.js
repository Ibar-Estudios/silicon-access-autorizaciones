async function request(method, path, body) {
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw Object.assign(new Error('No se pudo conectar con el servidor'), { status: 0, fields: {} });
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw Object.assign(new Error(data?.error ?? 'Error inesperado'), { status: res.status, fields: data?.fields ?? {} });
  }
  return data;
}

export const api = {
  meta: () => request('GET', '/api/meta'),
  config: () => request('GET', '/api/config'),
  saveConfig: (config) => request('PUT', '/api/config', config),
  preview: (payload) => request('POST', '/api/authorizations/preview', payload),
  create: (payload) => request('POST', '/api/authorizations', payload),
  list: () => request('GET', '/api/authorizations'),
  invitation: (token) => request('GET', `/api/invitations/${encodeURIComponent(token)}`),
  register: (token, data) => request('POST', `/api/invitations/${encodeURIComponent(token)}/register`, data),
  email: (token) => request('GET', `/api/invitations/${encodeURIComponent(token)}/email`),
};

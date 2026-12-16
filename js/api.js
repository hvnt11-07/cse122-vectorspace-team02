const BASE_URL = 'http://localhost:3001';

async function request(path, options = {}) {
  const res = await fetch(BASE_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.status === 204 ? null : res.json();
}

export const get = (path) => request(path);

export const api = {
  getAll: (entity, query = '') => request(`/${entity}${query}`),
  getById: (entity, id) => request(`/${entity}/${id}`),
  create: (entity, data) => request(`/${entity}`, {
    method: 'POST',
    body: JSON.stringify({ ...data, createdAt: new Date().toISOString() }),
  }),
  update: (entity, id, data) => request(`/${entity}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ ...data, updatedAt: new Date().toISOString() }),
  }),
  remove: (entity, id) => request(`/${entity}/${id}`, { method: 'DELETE' }),
};
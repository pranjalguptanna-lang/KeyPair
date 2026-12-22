import { api } from './api.js';

function cleanParams(params = {}) {
  const out = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      out[k] = v;
    }
  }
  return out;
}

export async function fetchConnections(params = {}) {
  const { data } = await api.get('/connections', { params: cleanParams(params) });
  return data.data;
}

export async function fetchConnectionById(id) {
  const { data } = await api.get(`/connections/${id}`);
  return data.data.item;
}

export async function createConnection(payload) {
  const { data } = await api.post('/connections', payload);
  return data.data.item;
}

export async function respondToConnection(id, status) {
  const { data } = await api.patch(`/connections/${id}/respond`, { status });
  return data.data.item;
}

export async function fetchCompatibilityBreakdown(targetType, targetId) {
  const { data } = await api.get(`/compatibility/${targetType}/${targetId}`);
  return data.data.compatibility;
}

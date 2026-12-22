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

export async function fetchFlatmateRequests(params = {}) {
  const { data } = await api.get('/flatmate-requests', { params: cleanParams(params) });
  return data.data;
}

export async function fetchMyFlatmateRequests() {
  const { data } = await api.get('/flatmate-requests/mine');
  return data.data.items;
}

export async function fetchFlatmateRequestById(id) {
  const { data } = await api.get(`/flatmate-requests/${id}`);
  return data.data.item;
}

export async function createFlatmateRequest(payload) {
  const { data } = await api.post('/flatmate-requests', payload);
  return data.data.item;
}

export async function updateFlatmateRequest(id, payload) {
  const { data } = await api.patch(`/flatmate-requests/${id}`, payload);
  return data.data.item;
}

export async function deleteFlatmateRequest(id) {
  const { data } = await api.delete(`/flatmate-requests/${id}`);
  return data.data;
}

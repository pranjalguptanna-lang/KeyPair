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

export async function fetchListings(params = {}) {
  const { data } = await api.get('/listings', { params: cleanParams(params) });
  return data.data;
}

export async function fetchMyListings() {
  const { data } = await api.get('/listings/mine');
  return data.data.items;
}

export async function fetchListingById(id) {
  const { data } = await api.get(`/listings/${id}`);
  return data.data.item;
}

export async function createListing(payload) {
  const { data } = await api.post('/listings', payload);
  return data.data.item;
}

export async function updateListing(id, payload) {
  const { data } = await api.patch(`/listings/${id}`, payload);
  return data.data.item;
}

export async function deleteListing(id) {
  const { data } = await api.delete(`/listings/${id}`);
  return data.data;
}

import { api } from './api.js';

export const REPORT_REASONS = [
  { value: 'HIDDEN_BROKERAGE', label: 'Hidden brokerage / misleading Direct tag' },
  { value: 'WRONG_PRICE', label: 'Incorrect rent, deposit, or utility cost' },
  { value: 'FAKE_PHOTOS', label: 'Fake or misleading photos' },
  { value: 'SCAM_OR_FRAUD', label: 'Suspicious / scam listing' },
  { value: 'ALREADY_FILLED', label: 'Room is already filled' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate content' },
  { value: 'OTHER', label: 'Other issue' },
];

export async function reportListing(listingId, payload) {
  const { data } = await api.post(`/reports/listings/${listingId}`, payload);
  return data.data;
}

export async function fetchAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data.data;
}

export async function fetchAdminReports(params = {}) {
  const cleaned = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') cleaned[k] = v;
  }
  const { data } = await api.get('/admin/reports', { params: cleaned });
  return data.data;
}

export async function fetchFlaggedListings() {
  const { data } = await api.get('/admin/flagged-listings');
  return data.data.items;
}

export async function resolveAdminReport(reportId, payload) {
  const { data } = await api.patch(`/admin/reports/${reportId}/resolve`, payload);
  return data.data.item;
}

export async function fetchAdminConnections(params = {}) {
  const cleaned = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') cleaned[k] = v;
  }
  const { data } = await api.get('/admin/connections', { params: cleaned });
  return data.data;
}

export async function replyToAdminConnection(connectionId, payload) {
  const { data } = await api.patch(`/admin/connections/${connectionId}/reply`, payload);
  return data.data;
}

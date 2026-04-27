/**
 * Simplified API Client
 * Clean, focused API calls for the simplified system
 */

const API_BASE = (import.meta as any).env?.VITE_API_BASE || (window as any).__API_BASE__ || 'http://localhost:4000';

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json();
}

export async function apiPost<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST ${path} failed: ${res.status}`);
  return res.json();
}

export async function apiPut<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PUT ${path} failed: ${res.status}`);
  return res.json();
}

// Train API
export async function getTrains(): Promise<any> {
  return apiGet('/trains');
}

export async function getTrainById(trainId: string): Promise<any> {
  return apiGet(`/trains/${trainId}`);
}

export async function getTrainStatus(trainId: string): Promise<any> {
  return apiGet(`/trains/${trainId}/status`);
}

export async function getTrainAlerts(trainId: string): Promise<any> {
  return apiGet(`/trains/${trainId}/alerts`);
}

export async function updateTrainStatus(trainId: string, status: string, reason?: string): Promise<any> {
  return apiPut(`/trains/${trainId}/status`, { status, reason });
}

export async function acknowledgeAlert(trainId: string, alertId: string): Promise<any> {
  return apiPut(`/trains/${trainId}/alerts/${alertId}/acknowledge`, {});
}

// Route API
export async function getAvailableRoutes(): Promise<any> {
  return apiGet('/routes/available');
}

export async function optimizeRoutes(trainId: string, availableRoutes: any[]): Promise<any> {
  return apiPost('/routes/optimize', { trainId, availableRoutes });
}

// Statistics API
export async function getTrainStatistics(): Promise<any> {
  return apiGet('/trains/stats/summary');
}

export async function getHealthStatus(): Promise<any> {
  return apiGet('/trains/health/status');
}

export { API_BASE };


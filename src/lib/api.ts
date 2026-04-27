const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:4000';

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

// Train data API calls
export async function getTrainData(): Promise<any> {
  return apiGet('/ml/data/trains');
}

export async function getRecommendations(): Promise<any> {
  return apiGet('/ml/recommendations');
}

export async function getAlerts(): Promise<any> {
  return apiGet('/ml/alerts');
}

export async function getDataStatistics(): Promise<any> {
  return apiGet('/ml/data/statistics');
}

export async function loadTrainData(): Promise<any> {
  return apiGet('/ml/train');
}

export async function checkDataHealth(): Promise<any> {
  return apiGet('/ml/health');
}

export async function chatWithAgent(payload: { question: string; history?: Array<{ role: 'user' | 'assistant'; content: string }>; }): Promise<{ answer: string; citations?: string[]; model?: string; }> {
  return apiPost('/ml/chat', payload);
}

// Legacy compatibility functions
export async function getDataRecommendations(): Promise<any> {
  return getRecommendations();
}

export async function getAgnTeamsRecommendations(): Promise<any> {
  return getRecommendations();
}

export async function getAgnTeamsMaintenanceRecommendations(): Promise<any> {
  return getRecommendations();
}

export async function getRealTimeUpdates(lastUpdate?: string): Promise<any> {
  return getAlerts();
}

export async function getTrainById(trainId: string): Promise<any> {
  throw new Error('Not implemented in simplified version');
}

export async function bulkUpdateTrains(updates: any[]): Promise<any> {
  throw new Error('Not implemented in simplified version');
}

export async function predictTrainReadiness(predictions: any[]): Promise<any> {
  throw new Error('Not implemented in simplified version');
}

export async function getModelMetrics(): Promise<any> {
  return apiGet('/ml/model/metrics');
}

export { API_BASE };
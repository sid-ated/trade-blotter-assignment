import type { CreateTradeRequest, Trade, UpdateTradeRequest } from './types';

export const API_BASE = 'http://localhost:5184';

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

export const api = {
  getTrades: () => fetch(`${API_BASE}/trades`).then(json<Trade[]>),

  createTrade: (req: CreateTradeRequest) =>
    fetch(`${API_BASE}/trades`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    }).then(json<Trade>),

  updateTrade: (id: string, req: UpdateTradeRequest) =>
    fetch(`${API_BASE}/trades/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    }).then(json<Trade>),

  cancelTrade: (id: string) =>
    fetch(`${API_BASE}/trades/${id}/cancel`, { method: 'POST' }).then(json<Trade>),

  generatorStatus: () =>
    fetch(`${API_BASE}/generator/status`).then(json<{ running: boolean }>),

  startGenerator: () =>
    fetch(`${API_BASE}/generator/start`, { method: 'POST' }).then(json<{ running: boolean }>),

  stopGenerator: () =>
    fetch(`${API_BASE}/generator/stop`, { method: 'POST' }).then(json<{ running: boolean }>),
};

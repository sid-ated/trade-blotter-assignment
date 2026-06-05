import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, API_BASE } from './client';
import { makeTrade } from '../test/factories';

function mockFetchOnce(body: unknown, ok = true, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('api client', () => {
  beforeEach(() => vi.restoreAllMocks());
  afterEach(() => vi.unstubAllGlobals());

  it('getTrades issues GET /trades', async () => {
    const fetchMock = mockFetchOnce([makeTrade()]);
    await api.getTrades();
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE}/trades`);
  });

  it('createTrade POSTs the new trade to /trades', async () => {
    const fetchMock = mockFetchOnce(makeTrade());
    await api.createTrade({ symbol: 'AAPL', side: 'Buy', quantity: 10, price: 1 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API_BASE}/trades`);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({ symbol: 'AAPL', side: 'Buy' });
  });

  it('updateTrade PUTs quantity/price to /trades/{id}', async () => {
    const fetchMock = mockFetchOnce(makeTrade());
    await api.updateTrade('TRD-3', { quantity: 5, price: 9 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API_BASE}/trades/TRD-3`);
    expect(init.method).toBe('PUT');
  });

  it('cancelTrade POSTs to /trades/{id}/cancel', async () => {
    const fetchMock = mockFetchOnce(makeTrade({ status: 'Cancelled' }));
    await api.cancelTrade('TRD-3');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API_BASE}/trades/TRD-3/cancel`);
    expect(init.method).toBe('POST');
  });

  it('startGenerator / stopGenerator hit the generator endpoints', async () => {
    const startMock = mockFetchOnce({ running: true });
    await api.startGenerator();
    expect(startMock).toHaveBeenCalledWith(`${API_BASE}/generator/start`, { method: 'POST' });

    const stopMock = mockFetchOnce({ running: false });
    await api.stopGenerator();
    expect(stopMock).toHaveBeenCalledWith(`${API_BASE}/generator/stop`, { method: 'POST' });
  });

  it('throws on a non-OK response', async () => {
    mockFetchOnce('Bad Request', false, 400);
    await expect(api.createTrade({ symbol: '', side: 'Buy', quantity: 0, price: 0 })).rejects.toThrow();
  });
});

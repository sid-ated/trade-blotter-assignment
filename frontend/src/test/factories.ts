import type { Trade, TradeEvent } from '../api/types';

let seq = 0;

export function makeTrade(overrides: Partial<Trade> = {}): Trade {
  seq += 1;
  return {
    tradeId: `TRD-${seq}`,
    symbol: 'AAPL',
    side: 'Buy',
    quantity: 100,
    price: 150.5,
    trader: 'User',
    status: 'New',
    updatedAt: new Date(2026, 0, 1, 12, 0, seq).toISOString(),
    ...overrides,
  };
}

export function makeEvent(type: TradeEvent['type'], trade: Trade, actor = 'Algo-1'): TradeEvent {
  return { type, trade, actor };
}

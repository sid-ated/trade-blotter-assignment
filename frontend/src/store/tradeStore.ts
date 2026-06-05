import { create } from 'zustand';
import type { Trade, TradeEvent } from '../api/types';

export type ConnectionState = 'connected' | 'reconnecting' | 'disconnected';

interface FlashInfo {
  type: TradeEvent['type'];
  at: number;
}

interface TradeState {
  trades: Trade[];
  connection: ConnectionState;
  flashes: Record<string, FlashInfo>;
  setTrades: (trades: Trade[]) => void;
  applyEvent: (evt: TradeEvent) => void;
  setConnection: (c: ConnectionState) => void;
  clearFlash: (id: string) => void;
}

export const useTradeStore = create<TradeState>((set) => ({
  trades: [],
  connection: 'disconnected',
  flashes: {},

  setTrades: (trades) =>
    set({ trades: [...trades].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) }),

  applyEvent: (evt) =>
    set((state) => {
      const rest = state.trades.filter((t) => t.tradeId !== evt.trade.tradeId);
      // newest changed on top
      const trades = [evt.trade, ...rest].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      return {
        trades,
        flashes: { ...state.flashes, [evt.trade.tradeId]: { type: evt.type, at: Date.now() } },
      };
    }),

  setConnection: (connection) => set({ connection }),

  clearFlash: (id) =>
    set((state) => {
      const flashes = { ...state.flashes };
      delete flashes[id];
      return { flashes };
    }),
}));

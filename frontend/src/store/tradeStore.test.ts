import { beforeEach, describe, expect, it } from 'vitest';
import { useTradeStore } from './tradeStore';
import { makeEvent, makeTrade } from '../test/factories';

const reset = () =>
  useTradeStore.setState({ trades: [], connection: 'disconnected', flashes: {} });

const state = () => useTradeStore.getState();

describe('tradeStore', () => {
  beforeEach(reset);

  describe('setTrades', () => {
    it('sorts trades newest-changed first on initial load', () => {
      const older = makeTrade({ tradeId: 'TRD-A', updatedAt: '2026-01-01T10:00:00.000Z' });
      const newer = makeTrade({ tradeId: 'TRD-B', updatedAt: '2026-01-01T11:00:00.000Z' });
      state().setTrades([older, newer]);
      expect(state().trades.map((t) => t.tradeId)).toEqual(['TRD-B', 'TRD-A']);
    });
  });

  describe('applyEvent', () => {
    it('inserts a created trade at the top', () => {
      const existing = makeTrade({ tradeId: 'TRD-1', updatedAt: '2026-01-01T10:00:00.000Z' });
      state().setTrades([existing]);
      const fresh = makeTrade({ tradeId: 'TRD-2', updatedAt: '2026-01-01T12:00:00.000Z' });
      state().applyEvent(makeEvent('Created', fresh));
      expect(state().trades[0].tradeId).toBe('TRD-2');
      expect(state().trades).toHaveLength(2);
    });

    it('updates an existing trade in place and raises it to the top', () => {
      const a = makeTrade({ tradeId: 'TRD-1', updatedAt: '2026-01-01T10:00:00.000Z' });
      const b = makeTrade({ tradeId: 'TRD-2', updatedAt: '2026-01-01T11:00:00.000Z' });
      state().setTrades([a, b]);
      const amended = { ...a, quantity: 999, status: 'Amended' as const, updatedAt: '2026-01-01T12:00:00.000Z' };
      state().applyEvent(makeEvent('Updated', amended));
      expect(state().trades).toHaveLength(2); // no duplicate row
      expect(state().trades[0].tradeId).toBe('TRD-1');
      expect(state().trades[0].quantity).toBe(999);
    });

    it('marks a cancelled trade without removing the row', () => {
      const t = makeTrade({ tradeId: 'TRD-1' });
      state().setTrades([t]);
      state().applyEvent(makeEvent('Cancelled', { ...t, status: 'Cancelled' }));
      expect(state().trades).toHaveLength(1);
      expect(state().trades[0].status).toBe('Cancelled');
    });

    it('records a flash keyed by trade id and tagged with the action type', () => {
      const t = makeTrade({ tradeId: 'TRD-1' });
      state().applyEvent(makeEvent('Created', t));
      expect(state().flashes['TRD-1'].type).toBe('Created');
    });
  });

  describe('clearFlash', () => {
    it('removes a flash entry for a trade', () => {
      const t = makeTrade({ tradeId: 'TRD-1' });
      state().applyEvent(makeEvent('Updated', t));
      state().clearFlash('TRD-1');
      expect(state().flashes['TRD-1']).toBeUndefined();
    });
  });

  describe('setConnection', () => {
    it('tracks the live connection state', () => {
      state().setConnection('connected');
      expect(state().connection).toBe('connected');
      state().setConnection('reconnecting');
      expect(state().connection).toBe('reconnecting');
    });
  });
});

import { useCallback, useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { useSnackbar } from 'notistack';
import type { HubConnection } from '@microsoft/signalr';
import { Toolbar } from './components/Toolbar';
import { TradeGrid } from './components/TradeGrid';
import { AddTradeDialog } from './components/AddTradeDialog';
import { UpdateTradeDialog } from './components/UpdateTradeDialog';
import { useTradeStore } from './store/tradeStore';
import { api } from './api/client';
import { createConnection, onGeneratorState, onTradeEvent } from './api/signalr';
import type { CreateTradeRequest, Trade, TradeEvent, UpdateTradeRequest } from './api/types';

const actionVerb: Record<TradeEvent['type'], string> = {
  Created: 'added',
  Updated: 'amended',
  Cancelled: 'cancelled',
};

export default function App() {
  const { enqueueSnackbar } = useSnackbar();
  const { setTrades, applyEvent, setConnection, clearFlash } = useTradeStore();
  const connection = useTradeStore((s) => s.connection);
  const flashes = useTradeStore((s) => s.flashes);

  const [addOpen, setAddOpen] = useState(false);
  const [editTrade, setEditTrade] = useState<Trade | null>(null);
  const [generatorRunning, setGeneratorRunning] = useState(false);
  const connRef = useRef<HubConnection | null>(null);

  // Initial load + SignalR wiring
  useEffect(() => {
    api.getTrades().then(setTrades).catch(() => {});
    api.generatorStatus().then((s) => setGeneratorRunning(s.running)).catch(() => {});

    const conn = createConnection();
    connRef.current = conn;

    onTradeEvent(conn, (evt) => {
      applyEvent(evt);
      enqueueSnackbar(`${evt.actor} ${actionVerb[evt.type]} ${evt.trade.tradeId} (${evt.trade.symbol})`, {
        variant: evt.type === 'Cancelled' ? 'error' : evt.type === 'Updated' ? 'warning' : 'success',
        autoHideDuration: 2000,
      });
    });

    onGeneratorState(conn, setGeneratorRunning);

    conn.onreconnecting(() => setConnection('reconnecting'));
    conn.onreconnected(() => {
      setConnection('connected');
      api.getTrades().then(setTrades).catch(() => {}); // resync state on reconnect
      api.generatorStatus().then((s) => setGeneratorRunning(s.running)).catch(() => {});
    });
    conn.onclose(() => setConnection('disconnected'));

    conn.start()
      .then(() => setConnection('connected'))
      .catch(() => setConnection('disconnected'));

    return () => { conn.stop(); };
  }, [applyEvent, enqueueSnackbar, setConnection, setTrades]);

  // Expire flash highlights
  useEffect(() => {
    const ids = Object.keys(flashes);
    if (ids.length === 0) return;
    const timers = ids.map((id) => setTimeout(() => clearFlash(id), 1200));
    return () => timers.forEach(clearTimeout);
  }, [flashes, clearFlash]);

  const handleAdd = useCallback((req: CreateTradeRequest) => {
    api.createTrade(req).catch((e) => enqueueSnackbar(String(e), { variant: 'error' }));
  }, [enqueueSnackbar]);

  const handleUpdate = useCallback((id: string, req: UpdateTradeRequest) => {
    api.updateTrade(id, req).catch((e) => enqueueSnackbar(String(e), { variant: 'error' }));
  }, [enqueueSnackbar]);

  const handleCancel = useCallback((trade: Trade) => {
    if (!window.confirm(`Cancel ${trade.tradeId} (${trade.symbol})? This is permanent.`)) return;
    api.cancelTrade(trade.tradeId).catch((e) => enqueueSnackbar(String(e), { variant: 'error' }));
  }, [enqueueSnackbar]);

  const toggleGenerator = useCallback(async () => {
    try {
      const res = generatorRunning ? await api.stopGenerator() : await api.startGenerator();
      setGeneratorRunning(res.running);
    } catch (e) {
      enqueueSnackbar(String(e), { variant: 'error' });
    }
  }, [generatorRunning, enqueueSnackbar]);

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Toolbar
        connection={connection}
        generatorRunning={generatorRunning}
        onAdd={() => setAddOpen(true)}
        onToggleGenerator={toggleGenerator}
      />
      <Box sx={{ flexGrow: 1, p: 2, minHeight: 0 }}>
        <TradeGrid onEdit={setEditTrade} onCancel={handleCancel} />
      </Box>
      <AddTradeDialog open={addOpen} onClose={() => setAddOpen(false)} onSubmit={handleAdd} />
      <UpdateTradeDialog trade={editTrade} onClose={() => setEditTrade(null)} onSubmit={handleUpdate} />
    </Box>
  );
}

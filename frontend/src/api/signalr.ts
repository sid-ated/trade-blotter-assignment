import * as signalR from '@microsoft/signalr';
import type { TradeEvent } from './types';
import { API_BASE } from './client';

export function createConnection() {
  return new signalR.HubConnectionBuilder()
    .withUrl(`${API_BASE}/hubs/trades`)
    .withAutomaticReconnect([0, 1000, 2000, 5000, 10000])
    .configureLogging(signalR.LogLevel.Warning)
    .build();
}

export type TradeEventHandler = (evt: TradeEvent) => void;

export function onTradeEvent(conn: signalR.HubConnection, handler: TradeEventHandler) {
  conn.on('TradeEvent', handler);
}

export function onGeneratorState(conn: signalR.HubConnection, handler: (running: boolean) => void) {
  conn.on('GeneratorState', (payload: { running: boolean }) => handler(payload.running));
}

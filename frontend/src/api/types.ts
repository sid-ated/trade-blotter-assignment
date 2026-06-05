export type TradeSide = 'Buy' | 'Sell';
export type TradeStatus = 'New' | 'Amended' | 'Cancelled';
export type TradeEventType = 'Created' | 'Updated' | 'Cancelled';

export interface Trade {
  tradeId: string;
  symbol: string;
  side: TradeSide;
  quantity: number;
  price: number;
  trader: string;
  status: TradeStatus;
  updatedAt: string;
}

export interface TradeEvent {
  type: TradeEventType;
  trade: Trade;
  actor: string;
}

export interface CreateTradeRequest {
  symbol: string;
  side: TradeSide;
  quantity: number;
  price: number;
  trader?: string;
}

export interface UpdateTradeRequest {
  quantity: number;
  price: number;
}

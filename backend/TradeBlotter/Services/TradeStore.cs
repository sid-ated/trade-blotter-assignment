using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;
using TradeBlotter.Hubs;
using TradeBlotter.Models;

namespace TradeBlotter.Services;

public class TradeStore
{
    private readonly ConcurrentDictionary<string, Trade> _trades = new();
    private readonly IHubContext<TradeHub> _hub;
    private int _seq;

    public TradeStore(IHubContext<TradeHub> hub) => _hub = hub;

    public IReadOnlyCollection<Trade> GetAll() =>
        _trades.Values.OrderByDescending(t => t.UpdatedAt).ToList();

    public Trade Create(CreateTradeRequest req, string actor)
    {
        var id = $"TRD-{Interlocked.Increment(ref _seq)}";
        var trade = new Trade
        {
            TradeId = id,
            Symbol = req.Symbol,
            Side = req.Side,
            Quantity = req.Quantity,
            Price = req.Price,
            Trader = string.IsNullOrWhiteSpace(req.Trader) ? actor : req.Trader,
            Status = TradeStatus.New,
            UpdatedAt = DateTimeOffset.UtcNow
        };
        _trades[id] = trade;
        Broadcast(TradeEventType.Created, trade, actor);
        return trade;
    }

    public Trade? Update(string id, UpdateTradeRequest req, string actor)
    {
        if (!_trades.TryGetValue(id, out var trade)) return null;
        if (trade.Status == TradeStatus.Cancelled) return trade; // terminal, no-op
        trade.Quantity = req.Quantity;
        trade.Price = req.Price;
        trade.Status = TradeStatus.Amended;
        trade.Trader = actor;
        trade.UpdatedAt = DateTimeOffset.UtcNow;
        Broadcast(TradeEventType.Updated, trade, actor);
        return trade;
    }

    public Trade? Cancel(string id, string actor)
    {
        if (!_trades.TryGetValue(id, out var trade)) return null;
        if (trade.Status == TradeStatus.Cancelled) return trade;
        trade.Status = TradeStatus.Cancelled;
        trade.Trader = actor;
        trade.UpdatedAt = DateTimeOffset.UtcNow;
        Broadcast(TradeEventType.Cancelled, trade, actor);
        return trade;
    }

    public IReadOnlyList<Trade> ActiveTrades() =>
        _trades.Values.Where(t => t.Status != TradeStatus.Cancelled).ToList();

    private void Broadcast(TradeEventType type, Trade trade, string actor)
    {
        var evt = new TradeEvent { Type = type, Trade = trade, Actor = actor };
        _hub.Clients.All.SendAsync("TradeEvent", evt);
    }
}

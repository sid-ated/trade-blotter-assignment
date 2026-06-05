using Microsoft.AspNetCore.SignalR;
using TradeBlotter.Hubs;
using TradeBlotter.Models;

namespace TradeBlotter.Services;

public class EventGenerator
{
    private readonly TradeStore _store;
    private readonly IHubContext<TradeHub> _hub;
    private readonly ILogger<EventGenerator> _logger;
    private readonly string[] _symbols = { "AAPL", "MSFT", "GOOG", "AMZN", "TSLA", "NVDA", "META", "JPM" };
    private readonly string[] _bots = { "Algo-1", "Bot-2", "Quant-3" };
    private readonly Random _rng = new();

    private CancellationTokenSource? _cts;
    private Task? _loop;
    private volatile bool _running;
    public bool IsRunning => _running;

    public EventGenerator(TradeStore store, IHubContext<TradeHub> hub, ILogger<EventGenerator> logger)
    {
        _store = store;
        _hub = hub;
        _logger = logger;
    }

    public void Start()
    {
        if (_running) return;
        _running = true;
        _cts = new CancellationTokenSource();
        _loop = RunAsync(_cts.Token);
        _logger.LogInformation("Event generator started");
        BroadcastState();
    }

    public void Stop()
    {
        _running = false;
        _cts?.Cancel();
        _logger.LogInformation("Event generator stopped");
        BroadcastState();
    }

    private void BroadcastState() =>
        _hub.Clients.All.SendAsync("GeneratorState", new { running = _running });

    private async Task RunAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try
            {
                await Task.Delay(_rng.Next(2000, 4000), ct);
                EmitOne();
            }
            catch (OperationCanceledException) { break; }
            catch (Exception ex) { _logger.LogError(ex, "Generator tick failed"); }
        }
    }

    private void EmitOne()
    {
        var actor = _bots[_rng.Next(_bots.Length)];
        var roll = _rng.NextDouble();
        var active = _store.ActiveTrades();

        // ~60% add, ~30% update, ~10% cancel (fall back to add if nothing to mutate)
        if (roll < 0.60 || active.Count == 0)
        {
            _store.Create(new CreateTradeRequest
            {
                Symbol = _symbols[_rng.Next(_symbols.Length)],
                Side = _rng.Next(2) == 0 ? TradeSide.Buy : TradeSide.Sell,
                Quantity = _rng.Next(1, 50) * 100,
                Price = Math.Round((decimal)(_rng.NextDouble() * 500 + 10), 2),
                Trader = actor
            }, actor);
        }
        else if (roll < 0.90)
        {
            var t = active[_rng.Next(active.Count)];
            _store.Update(t.TradeId, new UpdateTradeRequest
            {
                Quantity = _rng.Next(1, 50) * 100,
                Price = Math.Round((decimal)(_rng.NextDouble() * 500 + 10), 2)
            }, actor);
        }
        else
        {
            var t = active[_rng.Next(active.Count)];
            _store.Cancel(t.TradeId, actor);
        }
    }
}

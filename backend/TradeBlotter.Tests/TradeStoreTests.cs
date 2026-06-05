using TradeBlotter.Models;
using TradeBlotter.Services;
using Xunit;

namespace TradeBlotter.Tests;

/// <summary>
/// Covers the trade lifecycle and store invariants:
/// Add -> New -> (Amend -> Amended)* -> Cancel -> Cancelled (terminal),
/// backend-generated IDs, newest-changed-first ordering, and SignalR broadcast payloads.
/// </summary>
public class TradeStoreTests
{
    private static (TradeStore store, HubSpy spy) NewStore()
    {
        var spy = new HubSpy();
        return (new TradeStore(spy.HubContext.Object), spy);
    }

    private static CreateTradeRequest SampleCreate(string symbol = "AAPL") => new()
    {
        Symbol = symbol, Side = TradeSide.Buy, Quantity = 100, Price = 150.5m, Trader = "User"
    };

    // --- Create -------------------------------------------------------------

    [Fact]
    public void Create_AssignsBackendGeneratedId()
    {
        var (store, _) = NewStore();
        var trade = store.Create(SampleCreate(), "User");
        Assert.StartsWith("TRD-", trade.TradeId);
    }

    [Fact]
    public void Create_GeneratesUniqueSequentialIds()
    {
        var (store, _) = NewStore();
        var a = store.Create(SampleCreate(), "User");
        var b = store.Create(SampleCreate(), "User");
        Assert.NotEqual(a.TradeId, b.TradeId);
    }

    [Fact]
    public void Create_SetsStatusToNew()
    {
        var (store, _) = NewStore();
        var trade = store.Create(SampleCreate(), "User");
        Assert.Equal(TradeStatus.New, trade.Status);
    }

    [Fact]
    public void Create_BroadcastsCreatedEventWithActor()
    {
        var (store, spy) = NewStore();
        store.Create(SampleCreate(), "Algo-1");
        var (method, evt) = Assert.Single(spy.Sent);
        Assert.Equal("TradeEvent", method);
        Assert.Equal(TradeEventType.Created, evt.Type);
        Assert.Equal("Algo-1", evt.Actor);
    }

    // --- Update / Amend -----------------------------------------------------

    [Fact]
    public void Update_ChangesQuantityAndPrice()
    {
        var (store, _) = NewStore();
        var created = store.Create(SampleCreate(), "User");
        var updated = store.Update(created.TradeId, new UpdateTradeRequest { Quantity = 250, Price = 200m }, "User");
        Assert.Equal(250, updated!.Quantity);
        Assert.Equal(200m, updated.Price);
    }

    [Fact]
    public void Update_SetsStatusToAmended()
    {
        var (store, _) = NewStore();
        var created = store.Create(SampleCreate(), "User");
        var updated = store.Update(created.TradeId, new UpdateTradeRequest { Quantity = 250, Price = 200m }, "User");
        Assert.Equal(TradeStatus.Amended, updated!.Status);
    }

    [Fact]
    public void Update_DoesNotChangeSymbolOrSide()
    {
        var (store, _) = NewStore();
        var created = store.Create(SampleCreate("MSFT"), "User");
        var updated = store.Update(created.TradeId, new UpdateTradeRequest { Quantity = 5, Price = 9m }, "User");
        Assert.Equal("MSFT", updated!.Symbol);
        Assert.Equal(TradeSide.Buy, updated.Side);
    }

    [Fact]
    public void Update_AdvancesUpdatedAtTimestamp()
    {
        var (store, _) = NewStore();
        var created = store.Create(SampleCreate(), "User");
        var before = created.UpdatedAt;
        var updated = store.Update(created.TradeId, new UpdateTradeRequest { Quantity = 5, Price = 9m }, "User");
        Assert.True(updated!.UpdatedAt >= before);
    }

    [Fact]
    public void Update_ReturnsNullForUnknownTrade()
    {
        var (store, _) = NewStore();
        var result = store.Update("TRD-999", new UpdateTradeRequest { Quantity = 5, Price = 9m }, "User");
        Assert.Null(result);
    }

    [Fact]
    public void Update_BroadcastsUpdatedEvent()
    {
        var (store, spy) = NewStore();
        var created = store.Create(SampleCreate(), "User");
        store.Update(created.TradeId, new UpdateTradeRequest { Quantity = 5, Price = 9m }, "User");
        Assert.Equal(TradeEventType.Updated, spy.Sent[^1].Event.Type);
    }

    // --- Cancel (terminal) --------------------------------------------------

    [Fact]
    public void Cancel_SetsStatusToCancelled()
    {
        var (store, _) = NewStore();
        var created = store.Create(SampleCreate(), "User");
        var cancelled = store.Cancel(created.TradeId, "User");
        Assert.Equal(TradeStatus.Cancelled, cancelled!.Status);
    }

    [Fact]
    public void Cancel_IsTerminal_UpdateAfterCancelIsNoOp()
    {
        var (store, _) = NewStore();
        var created = store.Create(SampleCreate(), "User");
        store.Cancel(created.TradeId, "User");
        var afterUpdate = store.Update(created.TradeId, new UpdateTradeRequest { Quantity = 999, Price = 999m }, "User");
        Assert.Equal(TradeStatus.Cancelled, afterUpdate!.Status);
        Assert.Equal(100, afterUpdate.Quantity); // original quantity unchanged
    }

    [Fact]
    public void Cancel_IsIdempotent_SecondCancelDoesNotRebroadcast()
    {
        var (store, spy) = NewStore();
        var created = store.Create(SampleCreate(), "User");
        store.Cancel(created.TradeId, "User");
        var broadcastsAfterFirstCancel = spy.Sent.Count;
        store.Cancel(created.TradeId, "User");
        Assert.Equal(broadcastsAfterFirstCancel, spy.Sent.Count);
    }

    [Fact]
    public void Cancel_ReturnsNullForUnknownTrade()
    {
        var (store, _) = NewStore();
        Assert.Null(store.Cancel("TRD-999", "User"));
    }

    [Fact]
    public void Cancel_BroadcastsCancelledEvent()
    {
        var (store, spy) = NewStore();
        var created = store.Create(SampleCreate(), "User");
        store.Cancel(created.TradeId, "User");
        Assert.Equal(TradeEventType.Cancelled, spy.Sent[^1].Event.Type);
    }

    // --- Ordering & queries -------------------------------------------------

    [Fact]
    public void GetAll_ReturnsNewestChangedFirst()
    {
        var (store, _) = NewStore();
        var first = store.Create(SampleCreate("AAPL"), "User");
        store.Create(SampleCreate("MSFT"), "User");
        // amend the first trade so it becomes the most-recently-changed
        store.Update(first.TradeId, new UpdateTradeRequest { Quantity = 5, Price = 9m }, "User");

        var all = store.GetAll();
        Assert.Equal(first.TradeId, all.First().TradeId);
    }

    [Fact]
    public void ActiveTrades_ExcludesCancelledTrades()
    {
        var (store, _) = NewStore();
        var keep = store.Create(SampleCreate("AAPL"), "User");
        var drop = store.Create(SampleCreate("MSFT"), "User");
        store.Cancel(drop.TradeId, "User");

        var active = store.ActiveTrades();
        Assert.Contains(active, t => t.TradeId == keep.TradeId);
        Assert.DoesNotContain(active, t => t.TradeId == drop.TradeId);
    }

    [Fact]
    public void Create_FallsBackToActorWhenTraderMissing()
    {
        var (store, _) = NewStore();
        var trade = store.Create(new CreateTradeRequest
        {
            Symbol = "AAPL", Side = TradeSide.Sell, Quantity = 1, Price = 1m, Trader = ""
        }, "Bot-2");
        Assert.Equal("Bot-2", trade.Trader);
    }
}

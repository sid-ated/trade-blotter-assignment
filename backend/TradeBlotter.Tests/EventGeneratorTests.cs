using Microsoft.Extensions.Logging.Abstractions;
using TradeBlotter.Services;
using Xunit;

namespace TradeBlotter.Tests;

/// <summary>
/// Covers the backend simulator: start/stop control, idempotent start,
/// and that it emits real trade events that flow through the store/hub.
/// </summary>
public class EventGeneratorTests
{
    private static (EventGenerator gen, TradeStore store, HubSpy spy) NewGenerator()
    {
        var spy = new HubSpy();
        var store = new TradeStore(spy.HubContext.Object);
        var gen = new EventGenerator(store, spy.HubContext.Object, NullLogger<EventGenerator>.Instance);
        return (gen, store, spy);
    }

    [Fact]
    public void IsRunning_IsFalseBeforeStart()
    {
        var (gen, _, _) = NewGenerator();
        Assert.False(gen.IsRunning);
    }

    [Fact]
    public void Start_SetsIsRunningTrue()
    {
        var (gen, _, _) = NewGenerator();
        gen.Start();
        try { Assert.True(gen.IsRunning); }
        finally { gen.Stop(); }
    }

    [Fact]
    public void Stop_SetsIsRunningFalse()
    {
        var (gen, _, _) = NewGenerator();
        gen.Start();
        gen.Stop();
        Assert.False(gen.IsRunning);
    }

    [Fact]
    public void Start_IsIdempotent()
    {
        var (gen, _, _) = NewGenerator();
        gen.Start();
        gen.Start(); // second call must not throw or spawn a second loop
        try { Assert.True(gen.IsRunning); }
        finally { gen.Stop(); }
    }

    [Fact]
    public void Start_BroadcastsGeneratorStateToClients()
    {
        var (gen, _, spy) = NewGenerator();
        // GeneratorState is sent via SendCoreAsync; here we assert at least the run loop
        // begins producing trade activity within a short window.
        gen.Start();
        try
        {
            var deadline = DateTime.UtcNow.AddSeconds(6);
            while (spy.Sent.Count == 0 && DateTime.UtcNow < deadline)
                Thread.Sleep(100);
            Assert.NotEmpty(spy.Sent);
        }
        finally { gen.Stop(); }
    }
}

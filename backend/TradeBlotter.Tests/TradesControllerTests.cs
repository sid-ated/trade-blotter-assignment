using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging.Abstractions;
using TradeBlotter.Controllers;
using TradeBlotter.Models;
using TradeBlotter.Services;
using Xunit;

namespace TradeBlotter.Tests;

/// <summary>
/// Covers the REST surface: input validation (positive qty/price, required symbol),
/// correct status codes, and the generator control endpoints.
/// </summary>
public class TradesControllerTests
{
    private static (TradesController controller, TradeStore store) NewController()
    {
        var spy = new HubSpy();
        var store = new TradeStore(spy.HubContext.Object);
        return (new TradesController(store), store);
    }

    private static CreateTradeRequest ValidCreate() => new()
    {
        Symbol = "AAPL", Side = TradeSide.Buy, Quantity = 100, Price = 150m, Trader = "User"
    };

    [Fact]
    public void Create_WithValidInput_ReturnsCreated()
    {
        var (controller, _) = NewController();
        var result = controller.Create(ValidCreate());
        Assert.IsType<CreatedAtActionResult>(result.Result);
    }

    [Fact]
    public void Create_WithEmptySymbol_ReturnsBadRequest()
    {
        var (controller, _) = NewController();
        var req = ValidCreate(); req.Symbol = "";
        Assert.IsType<BadRequestObjectResult>(controller.Create(req).Result);
    }

    [Fact]
    public void Create_WithNonPositiveQuantity_ReturnsBadRequest()
    {
        var (controller, _) = NewController();
        var req = ValidCreate(); req.Quantity = 0;
        Assert.IsType<BadRequestObjectResult>(controller.Create(req).Result);
    }

    [Fact]
    public void Create_WithNonPositivePrice_ReturnsBadRequest()
    {
        var (controller, _) = NewController();
        var req = ValidCreate(); req.Price = -1;
        Assert.IsType<BadRequestObjectResult>(controller.Create(req).Result);
    }

    [Fact]
    public void Update_UnknownId_ReturnsNotFound()
    {
        var (controller, _) = NewController();
        var result = controller.Update("TRD-999", new UpdateTradeRequest { Quantity = 1, Price = 1 });
        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public void Update_WithNonPositiveQuantity_ReturnsBadRequest()
    {
        var (controller, store) = NewController();
        var created = store.Create(ValidCreate(), "User");
        var result = controller.Update(created.TradeId, new UpdateTradeRequest { Quantity = 0, Price = 1 });
        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public void Cancel_UnknownId_ReturnsNotFound()
    {
        var (controller, _) = NewController();
        Assert.IsType<NotFoundResult>(controller.Cancel("TRD-999").Result);
    }

    [Fact]
    public void Cancel_KnownId_ReturnsOk()
    {
        var (controller, store) = NewController();
        var created = store.Create(ValidCreate(), "User");
        Assert.IsType<OkObjectResult>(controller.Cancel(created.TradeId).Result);
    }

    [Fact]
    public void GetAll_ReturnsTradesNewestFirst()
    {
        var (controller, store) = NewController();
        store.Create(ValidCreate(), "User");
        var second = store.Create(ValidCreate(), "User");
        var all = controller.GetAll();
        Assert.Equal(second.TradeId, all.First().TradeId);
    }
}

/// <summary>Covers start/stop/status of the simulator via its REST controller.</summary>
public class GeneratorControllerTests
{
    private static GeneratorController NewController()
    {
        var spy = new HubSpy();
        var store = new TradeStore(spy.HubContext.Object);
        var gen = new EventGenerator(store, spy.HubContext.Object, NullLogger<EventGenerator>.Instance);
        return new GeneratorController(gen);
    }

    [Fact]
    public void Status_DefaultsToNotRunning()
    {
        var controller = NewController();
        Assert.Equal("{ running = False }", controller.Status().ToString());
    }

    [Fact]
    public void Start_ThenStop_TogglesRunningState()
    {
        var controller = NewController();
        var started = controller.Start().ToString();
        var stopped = controller.Stop().ToString();
        Assert.Equal("{ running = True }", started);
        Assert.Equal("{ running = False }", stopped);
    }
}

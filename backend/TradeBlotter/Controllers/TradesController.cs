using Microsoft.AspNetCore.Mvc;
using TradeBlotter.Models;
using TradeBlotter.Services;

namespace TradeBlotter.Controllers;

[ApiController]
[Route("trades")]
public class TradesController : ControllerBase
{
    private readonly TradeStore _store;
    public TradesController(TradeStore store) => _store = store;

    /// <summary>Initial load: all trades, newest changed first.</summary>
    [HttpGet]
    public IReadOnlyCollection<Trade> GetAll() => _store.GetAll();

    /// <summary>Create a trade. Backend assigns the ID and status New.</summary>
    [HttpPost]
    public ActionResult<Trade> Create([FromBody] CreateTradeRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Symbol)) return BadRequest("Symbol required");
        if (req.Quantity <= 0) return BadRequest("Quantity must be positive");
        if (req.Price <= 0) return BadRequest("Price must be positive");
        var trade = _store.Create(req, string.IsNullOrWhiteSpace(req.Trader) ? "User" : req.Trader);
        return CreatedAtAction(nameof(GetAll), new { id = trade.TradeId }, trade);
    }

    /// <summary>Amend quantity/price. Symbol and side are fixed.</summary>
    [HttpPut("{id}")]
    public ActionResult<Trade> Update(string id, [FromBody] UpdateTradeRequest req)
    {
        if (req.Quantity <= 0) return BadRequest("Quantity must be positive");
        if (req.Price <= 0) return BadRequest("Price must be positive");
        var trade = _store.Update(id, req, "User");
        return trade is null ? NotFound() : Ok(trade);
    }

    /// <summary>Cancel a trade (terminal soft status change).</summary>
    [HttpPost("{id}/cancel")]
    public ActionResult<Trade> Cancel(string id)
    {
        var trade = _store.Cancel(id, "User");
        return trade is null ? NotFound() : Ok(trade);
    }
}

[ApiController]
[Route("generator")]
public class GeneratorController : ControllerBase
{
    private readonly EventGenerator _generator;
    public GeneratorController(EventGenerator generator) => _generator = generator;

    [HttpGet("status")]
    public object Status() => new { running = _generator.IsRunning };

    [HttpPost("start")]
    public object Start() { _generator.Start(); return new { running = _generator.IsRunning }; }

    [HttpPost("stop")]
    public object Stop() { _generator.Stop(); return new { running = _generator.IsRunning }; }
}

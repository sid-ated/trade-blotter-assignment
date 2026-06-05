namespace TradeBlotter.Models;

public enum TradeSide { Buy, Sell }
public enum TradeStatus { New, Amended, Cancelled }

public class Trade
{
    public string TradeId { get; set; } = string.Empty;
    public string Symbol { get; set; } = string.Empty;
    public TradeSide Side { get; set; }
    public decimal Quantity { get; set; }
    public decimal Price { get; set; }
    public string Trader { get; set; } = string.Empty;
    public TradeStatus Status { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
}

public class CreateTradeRequest
{
    public string Symbol { get; set; } = string.Empty;
    public TradeSide Side { get; set; }
    public decimal Quantity { get; set; }
    public decimal Price { get; set; }
    public string Trader { get; set; } = "User";
}

public class UpdateTradeRequest
{
    public decimal Quantity { get; set; }
    public decimal Price { get; set; }
}

namespace TradeBlotter.Models;

public enum TradeEventType { Created, Updated, Cancelled }

public class TradeEvent
{
    public TradeEventType Type { get; set; }
    public Trade Trade { get; set; } = new();
    public string Actor { get; set; } = string.Empty;
}

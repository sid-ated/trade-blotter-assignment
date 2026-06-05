using Microsoft.AspNetCore.SignalR;
using Moq;
using TradeBlotter.Hubs;
using TradeBlotter.Models;

namespace TradeBlotter.Tests;

/// <summary>
/// Builds a TradeStore backed by a mocked SignalR hub and records every event the
/// store broadcasts, so tests can assert on the real-time payloads.
/// </summary>
public sealed class HubSpy
{
    public List<(string Method, TradeEvent Event)> Sent { get; } = new();
    public Mock<IHubContext<TradeHub>> HubContext { get; } = new();

    public HubSpy()
    {
        var clientProxy = new Mock<IClientProxy>();
        clientProxy
            .Setup(p => p.SendCoreAsync(It.IsAny<string>(), It.IsAny<object?[]>(), default))
            .Callback<string, object?[], System.Threading.CancellationToken>((method, args, _) =>
            {
                if (args.Length > 0 && args[0] is TradeEvent evt)
                    Sent.Add((method, evt));
            })
            .Returns(Task.CompletedTask);

        var clients = new Mock<IHubClients>();
        clients.Setup(c => c.All).Returns(clientProxy.Object);
        HubContext.Setup(h => h.Clients).Returns(clients.Object);
    }
}
